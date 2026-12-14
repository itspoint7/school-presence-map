#pragma once
#include <stdint.h>
#include <string.h>
#include <math.h>

struct Point {
    uint8_t mac[6];
    int8_t dbm;
};

inline int hexVal(char c) {
    if (c >= '0' && c <= '9') return c - '0';
    if (c >= 'a' && c <= 'f') return c - 'a' + 10;
    if (c >= 'A' && c <= 'F') return c - 'A' + 10;
    return -1;
}

// Одна строка тела запроса от метки: aa:bb:cc:dd:ee:ff,-62
inline bool parseTagLine(const char *p, Point &pt) {
    for (int i = 0; i < 6; ++i) {
        int hi = hexVal(p[0]), lo = hexVal(p[1]);
        if (hi < 0 || lo < 0) return false;
        pt.mac[i] = uint8_t(hi * 16 + lo);
        p += 2;
        if (i < 5 && *p++ != ':') return false;
    }
    if (*p++ != ',') return false;
    bool neg = false;
    if (*p == '-') { neg = true; ++p; }
    if (*p < '0' || *p > '9') return false;
    int v = 0;
    while (*p >= '0' && *p <= '9') {
        v = v * 10 + (*p++ - '0');
        if (v > 999) return false;
    }
    if (*p && *p != '\n' && *p != '\r') return false;
    if (neg) v = -v;
    if (v < -128 || v > 0) return false;
    pt.dbm = int8_t(v);
    return true;
}

// Тело POST /api/tag: по точке на строку, битые строки пропускаются.
inline int parseTag(const char *body, Point *out, int maxN) {
    int n = 0;
    for (const char *p = body; *p && n < maxN; ) {
        if (parseTagLine(p, out[n])) ++n;
        while (*p && *p != '\n') ++p;
        if (*p) ++p;
    }
    return n;
}
struct Room {
    char name[81];
    uint8_t count;
    Point points[16];
};
static_assert(sizeof(Room) == 194, "USB layout changed");

inline int predict(const Room *rooms, int n, const Point *scan, int size) {
    int index = -1;
    float best = 1e6f, second = 1e6f;
    for (int i = 0; i < n; ++i) {
        const Room &room = rooms[i];
        int sum = 0, matches = 0;
        for (int j = 0; j < room.count; ++j) {
            const Point &ref = room.points[j];
            int delta = 22;
            for (int k = 0; k < size; ++k) {
                if (memcmp(scan[k].mac, ref.mac, 6) == 0) {
                    delta = scan[k].dbm - ref.dbm;
                    ++matches;
                    break;
                }
            }
            sum += delta * delta;
        }
        if (matches < 3 || matches * 2 < room.count) continue;
        float score = sqrtf(float(sum) / room.count);
        if (score < best) {
            second = best;
            best = score;
            index = i;
        } else if (score < second) second = score;
    }
    return best <= 16 && second - best >= 2 ? index : -1;
}

// Классификация чужого скана (телефон-метка). Телефон — другая радиочасть:
// сравниваем только общие с моделью MAC, а систематический сдвиг уровня
// убираем медианой разностей. Порог мягче, чем у платы.
inline int predictTag(const Room *rooms, int n, const Point *scan, int size) {
    int index = -1;
    float best = 1e6f, second = 1e6f;
    int deltas[16];
    for (int i = 0; i < n; ++i) {
        const Room &room = rooms[i];
        int m = 0;
        for (int j = 0; j < room.count && m < 16; ++j) {
            const Point &ref = room.points[j];
            for (int k = 0; k < size; ++k)
                if (memcmp(scan[k].mac, ref.mac, 6) == 0) {
                    deltas[m++] = scan[k].dbm - ref.dbm;
                    break;
                }
        }
        if (m < 3 || m * 4 < room.count) continue;
        for (int a = 1; a < m; ++a) {  // сортировка вставками ради медианы
            int v = deltas[a], b = a - 1;
            while (b >= 0 && deltas[b] > v) { deltas[b + 1] = deltas[b]; --b; }
            deltas[b + 1] = v;
        }
        int median = (m & 1) ? deltas[m / 2] : (deltas[m / 2 - 1] + deltas[m / 2] + 1) / 2;
        int sum = 0;
        for (int a = 0; a < m; ++a) { int d = deltas[a] - median; sum += d * d; }
        float score = sqrtf(float(sum) / m);
        if (score < best) { second = best; best = score; index = i; }
        else if (score < second) second = score;
    }
    // настоящая комната на чужом устройстве даёт разброс 3–5 дБ, похожее
    // место (коридор) — около 10; порог 7 между ними, по живым замерам
    return best <= 7 && second - best >= 2 ? index : -1;
}
