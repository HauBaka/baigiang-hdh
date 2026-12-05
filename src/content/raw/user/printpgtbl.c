#include "user.h"

// printpgtbl cmd [args...]: in page table cua cmd ngay sau khi exec
int
main(int argc, char *argv[])
{
  if (argc < 2) {
    fprintf(2, "usage: printpgtbl cmd [args...]\n");
    exit(1);
  }

  printvm();
  exec(argv[1], &argv[1]);
  fprintf(2, "printpgtbl: exec %s failed\n", argv[1]);
  exit(1);
}
