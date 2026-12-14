#include <Unity.h>
#include "../src/matcher.h"

void setUp() {}
void tearDown() {}

void test_parse_tag_lines() {
    Point pts[96];
    const char *body =
        "aa:bb:cc:dd:ee:ff,-62\n"
        "\n"
        "\xd0\xbc\xd1\x83\xd1\x81\xd0\xbe\xd1\x80\n"
        "01:23:45:67:89:AB,-5\r\n";
    int n = parseTag(body, pts, 96);
    TEST_ASSERT_EQUAL_INT(2, n);
    const uint8_t mac1[] = {0xaa, 0xbb, 0xcc, 0xdd, 0xee, 0xff};
    TEST_ASSERT_EQUAL_UINT8_ARRAY(mac1, pts[0].mac, 6);
    TEST_ASSERT_EQUAL_INT8(-62, pts[0].dbm);
    const uint8_t mac2[] = {0x01, 0x23, 0x45, 0x67, 0x89, 0xab};
    TEST_ASSERT_EQUAL_UINT8_ARRAY(mac2, pts[1].mac, 6);
    TEST_ASSERT_EQUAL_INT8(-5, pts[1].dbm);
}

void test_parse_tag_rejects_bad_lines() {
    Point pts[96];
    TEST_ASSERT_EQUAL_INT(0, parseTag("", pts, 96));
    TEST_ASSERT_EQUAL_INT(0, parseTag("aa:bb:cc:dd:ee:ff -62\n", pts, 96));
    TEST_ASSERT_EQUAL_INT(0, parseTag("aa:bb:cc:dd:ee:ff,62\n", pts, 96));
    TEST_ASSERT_EQUAL_INT(0, parseTag("aa:bb:cc:dd:ee,-62\n", pts, 96));
    TEST_ASSERT_EQUAL_INT(0, parseTag("aa:bb:cc:dd:ee:ff,-999\n", pts, 96));
    // хорошие строки вокруг битой
    TEST_ASSERT_EQUAL_INT(2, parseTag("aa:bb:cc:dd:ee:ff,-62\nxx\n01:23:45:67:89:ab,-5\n", pts, 96));
    TEST_ASSERT_EQUAL_INT8(-62, pts[0].dbm);
    TEST_ASSERT_EQUAL_INT8(-5, pts[1].dbm);
}

void test_predict_picks_closest_room() {
    const uint8_t a[] = {0xaa, 0xbb, 0xcc, 0xdd, 0xee, 0xff};
    const uint8_t b[] = {0x11, 0x22, 0x33, 0x44, 0x55, 0x66};
    Room rooms[2] = {};
    strcpy(rooms[0].name, "Kitchen");
    rooms[0].count = 3;
    memcpy(rooms[0].points[0].mac, a, 6); rooms[0].points[0].dbm = -60;
    memcpy(rooms[0].points[1].mac, b, 6); rooms[0].points[1].dbm = -60;
    memcpy(rooms[0].points[2].mac, a, 6); rooms[0].points[2].dbm = -60;
    strcpy(rooms[1].name, "Room 2");
    rooms[1].count = 3;
    memcpy(rooms[1].points[0].mac, a, 6); rooms[1].points[0].dbm = -30;
    memcpy(rooms[1].points[1].mac, b, 6); rooms[1].points[1].dbm = -30;
    memcpy(rooms[1].points[2].mac, a, 6); rooms[1].points[2].dbm = -30;

    Point scan[2] = {{}, {}};
    memcpy(scan[0].mac, a, 6); scan[0].dbm = -58;
    memcpy(scan[1].mac, b, 6); scan[1].dbm = -61;
    TEST_ASSERT_EQUAL_INT(0, predict(rooms, 2, scan, 2));

    scan[0].dbm = -29; scan[1].dbm = -31;
    TEST_ASSERT_EQUAL_INT(1, predict(rooms, 2, scan, 2));

    // слишком далеко от обеих — не определена
    scan[0].dbm = -90; scan[1].dbm = -90;
    TEST_ASSERT_EQUAL_INT(-1, predict(rooms, 2, scan, 2));
}

void test_predict_tag_tolerant_to_device() {
    const uint8_t a[] = {0xaa, 0xbb, 0xcc, 0xdd, 0xee, 0xff};
    const uint8_t b[] = {0x11, 0x22, 0x33, 0x44, 0x55, 0x66};
    const uint8_t c[] = {0x22, 0x33, 0x44, 0x55, 0x66, 0x77};
    const uint8_t d[] = {0x33, 0x44, 0x55, 0x66, 0x77, 0x88};
    Room rooms[2] = {};
    strcpy(rooms[0].name, "Kitchen");
    rooms[0].count = 4;
    memcpy(rooms[0].points[0].mac, a, 6); rooms[0].points[0].dbm = -60;
    memcpy(rooms[0].points[1].mac, b, 6); rooms[0].points[1].dbm = -40;
    memcpy(rooms[0].points[2].mac, c, 6); rooms[0].points[2].dbm = -70;
    memcpy(rooms[0].points[3].mac, d, 6); rooms[0].points[3].dbm = -50;
    strcpy(rooms[1].name, "Room 826");
    rooms[1].count = 4;
    memcpy(rooms[1].points[0].mac, a, 6); rooms[1].points[0].dbm = -40;
    memcpy(rooms[1].points[1].mac, b, 6); rooms[1].points[1].dbm = -70;
    memcpy(rooms[1].points[2].mac, c, 6); rooms[1].points[2].dbm = -50;
    memcpy(rooms[1].points[3].mac, d, 6); rooms[1].points[3].dbm = -60;

    // телефон: всё на 10 дБ тише платы, сети d не видит
    Point scan[3] = {{}, {}, {}};
    memcpy(scan[0].mac, a, 6); scan[0].dbm = -70;
    memcpy(scan[1].mac, b, 6); scan[1].dbm = -50;
    memcpy(scan[2].mac, c, 6); scan[2].dbm = -80;
    TEST_ASSERT_EQUAL_INT(0, predictTag(rooms, 2, scan, 3));

    // тот же телефон в другой комнате
    scan[0].dbm = -50; scan[1].dbm = -80; scan[2].dbm = -60;
    TEST_ASSERT_EQUAL_INT(1, predictTag(rooms, 2, scan, 3));
}

void test_predict_tag_survives_flicker() {
    // комната с 8 опорными сетями, телефон стабильно видит только 3 из них:
    // половину требовать нельзя — одна мигнувшая сеть отбрасывает комнату
    const uint8_t macs[8][6] = {
        {0x01,0x01,0x01,0x01,0x01,0x01}, {0x02,0x02,0x02,0x02,0x02,0x02},
        {0x03,0x03,0x03,0x03,0x03,0x03}, {0x04,0x04,0x04,0x04,0x04,0x04},
        {0x05,0x05,0x05,0x05,0x05,0x05}, {0x06,0x06,0x06,0x06,0x06,0x06},
        {0x07,0x07,0x07,0x07,0x07,0x07}, {0x08,0x08,0x08,0x08,0x08,0x08},
    };
    Room rooms[2] = {};
    strcpy(rooms[0].name, "826");
    rooms[0].count = 8;
    const int refs0[8] = {-60, -40, -70, -50, -45, -65, -55, -75};
    for (int i = 0; i < 8; ++i) { memcpy(rooms[0].points[i].mac, macs[i], 6); rooms[0].points[i].dbm = refs0[i]; }
    strcpy(rooms[1].name, "Spalnya");
    rooms[1].count = 8;
    const int refs1[8] = {-50, -75, -35, -65, -40, -70, -60, -80};
    for (int i = 0; i < 8; ++i) { memcpy(rooms[1].points[i].mac, macs[i], 6); rooms[1].points[i].dbm = refs1[i]; }

    Point scan[3] = {{}, {}, {}};
    memcpy(scan[0].mac, macs[0], 6); scan[0].dbm = refs0[0] + 7;
    memcpy(scan[1].mac, macs[1], 6); scan[1].dbm = refs0[1] + 7;
    memcpy(scan[2].mac, macs[2], 6); scan[2].dbm = refs0[2] + 7;
    TEST_ASSERT_EQUAL_INT(0, predictTag(rooms, 2, scan, 3));
}

void test_predict_tag_rejects_lookalike_place() {
    // коридор: сетей комнаты видно много, но разброс уровней после
    // вычитания сдвига ~10 дБ — не комната
    const uint8_t macs[8][6] = {
        {0x11,0x11,0x11,0x11,0x11,0x11}, {0x12,0x12,0x12,0x12,0x12,0x12},
        {0x13,0x13,0x13,0x13,0x13,0x13}, {0x14,0x14,0x14,0x14,0x14,0x14},
        {0x15,0x15,0x15,0x15,0x15,0x15}, {0x16,0x16,0x16,0x16,0x16,0x16},
        {0x17,0x17,0x17,0x17,0x17,0x17}, {0x18,0x18,0x18,0x18,0x18,0x18},
    };
    Room room = {};
    strcpy(room.name, "826");
    room.count = 8;
    const int refs[8] = {-60, -40, -70, -50, -45, -65, -55, -75};
    for (int i = 0; i < 8; ++i) { memcpy(room.points[i].mac, macs[i], 6); room.points[i].dbm = refs[i]; }

    const int seen[8] = {-46, -48, -76, -34, -27, -55, -45, -54};
    Point scan[8] = {};
    for (int i = 0; i < 8; ++i) { memcpy(scan[i].mac, macs[i], 6); scan[i].dbm = seen[i]; }
    TEST_ASSERT_EQUAL_INT(-1, predictTag(&room, 1, scan, 8));
}

void test_train_room() {
    const uint8_t a[] = {0xaa, 0xbb, 0xcc, 0xdd, 0xee, 0xf1};
    const uint8_t b[] = {0xaa, 0xbb, 0xcc, 0xdd, 0xee, 0xf2};
    const uint8_t c[] = {0xaa, 0xbb, 0xcc, 0xdd, 0xee, 0xf3};
    const uint8_t d[] = {0xaa, 0xbb, 0xcc, 0xdd, 0xee, 0xf4};
    static Point scans[4][96] = {};
    int counts[4] = {4, 3, 2, 2};
    memcpy(scans[0][0].mac, a, 6); scans[0][0].dbm = -58;
    memcpy(scans[0][1].mac, b, 6); scans[0][1].dbm = -40;
    memcpy(scans[0][2].mac, c, 6); scans[0][2].dbm = -70;
    memcpy(scans[0][3].mac, d, 6); scans[0][3].dbm = -50;  // шум: видна раз
    memcpy(scans[1][0].mac, a, 6); scans[1][0].dbm = -62;
    memcpy(scans[1][1].mac, b, 6); scans[1][1].dbm = -44;
    memcpy(scans[1][2].mac, c, 6); scans[1][2].dbm = -72;
    memcpy(scans[2][0].mac, a, 6); scans[2][0].dbm = -60;
    memcpy(scans[2][1].mac, b, 6); scans[2][1].dbm = -42;
    memcpy(scans[3][0].mac, a, 6); scans[3][0].dbm = -60;
    memcpy(scans[3][1].mac, b, 6); scans[3][1].dbm = -42;

    Room r = {};
    TEST_ASSERT_TRUE(trainRoom(scans, counts, 4, r));
    TEST_ASSERT_EQUAL_INT(3, r.count);  // d отсеяна как шум
    // от самой громкой: b, a, c; медианы с округлением как в predictTag
    TEST_ASSERT_EQUAL_UINT8_ARRAY(b, r.points[0].mac, 6);
    TEST_ASSERT_EQUAL_INT8(-41, r.points[0].dbm);
    TEST_ASSERT_EQUAL_UINT8_ARRAY(a, r.points[1].mac, 6);
    TEST_ASSERT_EQUAL_INT8(-59, r.points[1].dbm);
    TEST_ASSERT_EQUAL_UINT8_ARRAY(c, r.points[2].mac, 6);
    TEST_ASSERT_EQUAL_INT8(-70, r.points[2].dbm);
}

int main() {
    UNITY_BEGIN();
    RUN_TEST(test_parse_tag_lines);
    RUN_TEST(test_parse_tag_rejects_bad_lines);
    RUN_TEST(test_predict_picks_closest_room);
    RUN_TEST(test_predict_tag_tolerant_to_device);
    RUN_TEST(test_predict_tag_survives_flicker);
    RUN_TEST(test_predict_tag_rejects_lookalike_place);
    RUN_TEST(test_train_room);
    return UNITY_END();
}
