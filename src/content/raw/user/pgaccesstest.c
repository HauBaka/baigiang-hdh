// Kiem thu pgaccess(): cham vao mot so page roi kiem tra bitmask tra ve.

#include "kernel/types.h"
#include "user/user.h"

#define PGSIZE 4096
#define MAXVA  (1L << 38)

static int total, failed;

static void
check(int ok, char *msg)
{
  total++;
  if (!ok)
    failed++;
  printf("  [%s] %s\n", ok ? "PASS" : "FAIL", msg);
}

// cap n page moi, tra ve dia chi page dau
static char *
alloc_pages(int n)
{
  char *base = sbrk(n * PGSIZE);
  if (base == (char *)-1) {
    printf("sbrk failed\n");
    exit(1);
  }
  return base;
}

// tra ve bitmask cua n page bat dau tu base (n <= 64)
static uint64
access_mask(char *base, int n)
{
  uint64 mask = 0;
  if (pgaccess(base, n, &mask) < 0) {
    printf("pgaccess failed\n");
    exit(1);
  }
  return mask;
}

static void
test_basic(void)
{
  printf("Test 1: chi bao cac page da truy cap\n");
  char *buf = alloc_pages(32);
  access_mask(buf, 32); // xoa bit A con sot lai

  buf[PGSIZE * 0] = 1;
  buf[PGSIZE * 2] = 1;
  buf[PGSIZE * 31] = 1;
  uint64 mask = access_mask(buf, 32);
  printf("  mask = %lx\n", mask);
  check(mask == ((1UL << 0) | (1UL << 2) | (1UL << 31)), "mask = bit 0, 2, 31");

  buf[PGSIZE * 5] = 1;
  check(access_mask(buf + 100, 32) == (1UL << 5),
        "va khong chan page: lam tron xuong, bit 5");
}

static void
test_clear(void)
{
  printf("Test 2: bit A duoc xoa sau moi lan goi\n");
  char *buf = alloc_pages(8);
  buf[PGSIZE * 3] = 1;
  check(access_mask(buf, 8) == (1UL << 3), "lan 1: bit 3");
  check(access_mask(buf, 8) == 0, "lan 2 (khong truy cap gi): 0");

  buf[PGSIZE * 3] = 2; // page van con trong TLB neu khong sfence_vma
  check(access_mask(buf, 8) == (1UL << 3),
        "truy cap lai cung page: bit 3 bat lai");
}

static void
test_read(void)
{
  printf("Test 3: chi doc cung tinh la truy cap\n");
  char *buf = alloc_pages(4);
  access_mask(buf, 4);

  volatile char c = buf[PGSIZE * 1];
  (void)c;
  check(access_mask(buf, 4) == (1UL << 1), "doc page 1: bit 1");
}

static void
test_full(void)
{
  printf("Test 4: du 64 page\n");
  char *buf = alloc_pages(64);
  for (int i = 0; i < 64; i++)
    buf[PGSIZE * i] = 1;
  check(access_mask(buf, 64) == ~0UL,
        "truy cap 64 page: mask = 0xffffffffffffffff");
}

static void
test_unmapped(void)
{
  printf("Test 5: page chua duoc map\n");
  char *buf = sbrklazy(4 * PGSIZE); // tang sz nhung chua cap page
  check(access_mask(buf, 4) == 0, "page lazy chua dung: 0");

  buf[PGSIZE * 2] = 1; // page fault -> kernel cap page
  check(access_mask(buf, 4) == (1UL << 2), "sau khi ghi page 2: bit 2");

  char *above = sbrk(0) + 16 * PGSIZE; // vuot qua sz
  check(access_mask(above, 4) == 0, "vung chua map phia tren sz: 0");
}

static void
test_small_buffer(void)
{
  printf("Test 6: chi ghi du so byte can thiet\n");
  char *buf = alloc_pages(8);
  access_mask(buf, 8);
  buf[PGSIZE * 7] = 1;

  unsigned char out[2] = {0, 0x55};
  check(pgaccess(buf, 8, out) == 0, "8 page: tra ve 0");
  check(out[0] == 0x80, "out[0] = 0x80 (bit 7)");
  check(out[1] == 0x55, "out[1] khong bi ghi de");
}

static void
test_bad_args(void)
{
  printf("Test 7: tham so sai\n");
  char *buf = alloc_pages(1);
  uint64 mask;

  check(pgaccess(buf, 0, &mask) < 0, "len = 0: -1");
  check(pgaccess(buf, -1, &mask) < 0, "len < 0: -1");
  check(pgaccess(buf, 65, &mask) < 0, "len > 64: -1");
  check(pgaccess((void *)MAXVA, 1, &mask) < 0, "va = MAXVA: -1");
  check(pgaccess((void *)(MAXVA - PGSIZE), 2, &mask) < 0,
        "vung vuot MAXVA: -1");
  check(pgaccess(buf, 1, (void *)(sbrk(0) + 16 * PGSIZE)) < 0,
        "buffer vuot sz: -1");
  check(pgaccess(buf, 1, (void *)0) < 0, "buffer o trang code (read-only): -1");
}

int
main(void)
{
  test_basic();
  test_clear();
  test_read();
  test_full();
  test_unmapped();
  test_small_buffer();
  test_bad_args();

  printf("\n%d/%d PASS\n", total - failed, total);
  exit(failed ? 1 : 0);
}
