# Bài giảng xv6-riscv: từ lời gọi hệ thống đến bộ nhớ ảo

Deck React (Vite, motion, shiki) cho buổi vấn đáp Hệ điều hành: Lab 0 (trace), Lab 1 (sysinfo), Lab 2 (Sv39).

## Chạy

```
npm install
npm run dev        # tự chạy sync-xv6 trước
```

Phím: Space/Chạy tiếp sang chặng kế, R chạy lại hiệu ứng, D vẽ, N ghi chú, K tra cứu nhanh.

## Nguồn dữ liệu

`scripts/sync-xv6.mjs` chép mã từ `../xv6-riscv` (nhánh `syscall` cho Lab 0, `lab1/sysinfo` cho Lab 1, cây làm việc cho Lab 2) và các patch trong `../labs` vào `src/content/raw`. Đầu ra thật của QEMU nằm trong `src/content/outputs`.

## Kiểm tra (chỉ cần đọc PASS/FAIL)

| Lệnh | Kiểm tra |
|---|---|
| `npx tsc -b --noEmit` | kiểu |
| `npm run test` | unit test |
| `npm run check:facts` | số liệu trong slide khớp đầu ra và patch, không emoji |
| `npm run build && npx playwright test` | duyệt mọi slide và bước, ghi chú và nét vẽ còn sau khi đổi trang, không tràn bố cục |

`density.spec.ts` còn in danh sách bước có nhiều chữ (> 700 ký tự) để xem lại.

## Thêm slide

Slide là `SlideDef` (`src/slides/types.ts`). Slide nền (thuật ngữ, ABI, bitmask, kỹ thuật C) và slide nối mạch nằm ở `src/slides/foundation/FoundationSlides.tsx`; thứ tự ghép ở `src/slides/registry.ts`.
