#ifndef SYSINFO_H
#define SYSINFO_H

// mot file dang mo
struct fileinfo {
  uint64 id; // dia chi struct file
  int type;  // FD_PIPE/FD_INODE/FD_DEVICE
  int readable, writable;
  int ref;         // so fd tro toi file
  int n_procs;     // so process giu file
  int pids[NPROC]; // pid cac process giu file
};

struct processinfo {
  int pid, state, p_pid; // p_pid = 0 neu khong co cha
  uint64 sched_events;   // so lan duoc schedule
  int n_files;           // so fd dang mo
  int ofiles[NOFILE];    // chi so vao files[]
};

struct sysinfo {
  int free_ram; // luong ram con trong
  int o_files;  // so file hop le
  int n_procs;  // so process hop le
  struct fileinfo files[NFILE];
  struct processinfo processes[NPROC];
};

#endif
