#include "user.h"

int main(int argc, char *argv[]) {
    // trace [mask] [proc]

    if (argc < 3) {
        fprintf(2, "Invalid! Use trace [mask] [proc]\n");
        exit(1);
    }

    int mask = atoi(argv[1]);
    trace(mask);

    if (exec(argv[2], &argv[2]) < 0) {
        fprintf(2, "trace: exec failed\n");
        exit(1);
    }

    return 0;

}