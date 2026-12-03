# Uizze UI/UX audit — 2026-12-03

Audit theo skill [`anti-ui-slop`](../.agents/skills/anti-ui-slop/SKILL.md) từ
[`uizze/uizze`](https://github.com/uizze/uizze), trên commit `c151b92` của
`main`. Đây là audit read-only cho showroom/docs; không phải chứng nhận WCAG và
không thay thế test trên trình đọc màn hình.

## Phạm vi và bằng chứng

- Trang/states đã xem: showroom `#button`, `#dashboard`, `#data-table`, liên kết
  lỗi `#no-such-component`, Docs `/docs`; tab Demo/Code/Props; palette Search,
  trạng thái rỗng và focus sau Escape.
- Môi trường: Chromium trên production build (`next start`), desktop 1440 × 900,
  mobile 390 × 844 và 320 × 800, light/dark.
- Contract theo Uizze: người dùng là frontend developer/agent; task chính là tìm,
  đánh giá, sao chép lệnh cài và hiểu API component. Mặc định của category là một
  catalog component kỹ thuật; đối lập dễ đoán là một landing page marketing. Điều
  riêng của sản phẩm phải là preview thật, source thật, install command và agent
  context xuất hiện ngay trong flow.
- Tham chiếu Uizze public catalogue:
  [GitHub Primer — Button](https://uizze.com/apps/39588749-c7a1-404b-b729-0d8b4b63d7b9)
  và [Atlassian Design System — Buttons](https://uizze.com/apps/bd8e38f0-04e6-4400-8f44-53b9404c131b).
  Hai ví dụ này chia component page theo examples/states và có mục lục trong trang.
  Uizze MCP trả phí không được kết nối; audit chỉ dùng catalogue công khai và render local.
- `count-finish.mjs` trên `app/showroom/*.tsx`, `app/demos/*.tsx` và hai block
  liên quan: 81 file, 0 error, 1 warning (`generic-dashboard-cues` trong
  `packages/registry/src/components/dashboard.tsx`); không có raw accent hue ngoài
  token trong phạm vi quét. Không audit radius vì một session khác đang xử lý shared radius.

## Kết luận ngắn

Showroom không rơi vào mẫu slop quen thuộc: không purple gradient, glow, emoji
chrome, gradient text hay hype hero. Chrome nhìn chung yên tĩnh, tokenized và phù
hợp một registry kỹ thuật. Vấn đề lớn nằm ở **độ phủ của examples**, **hiệu năng
payload ban đầu**, **một block dashboard còn generic/inert**, và vài điểm docs/API
reference khiến task “copy và dùng component” chưa trọn vẹn.

## Findings đã mở thành GitHub issues

| Mức | Finding                                                                                                                                                                                                               | Issue                                               |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| P1  | Component pages chưa cover đủ variants/states. Ví dụ Button mô tả sizes, shapes, loading và LinkButton nhưng Demo chỉ hiện một hàng variants cơ bản; Props có `size`, `shape`, `loading` mà không có ví dụ tương ứng. | [#35](https://github.com/tinhtute/design/issues/35) |
| P1  | `/` production HTML nặng khoảng 1.47 MB vì `app/app/page.tsx` đọc và highlight source của toàn bộ demo trước khi render; `/docs` chỉ khoảng 34.6 KB. Payload nén vẫn chênh nhau khoảng 112 KB so với 6.5 KB.          | [#36](https://github.com/tinhtute/design/issues/36) |
| P2  | Dashboard block còn generic/inert: worker banner + commerce metrics/orders, greeting, “Live”, các nút navigation/logout/export/report không làm gì, mobile bị clip trong shell scroll ngang.                          | [#37](https://github.com/tinhtute/design/issues/37) |
| P2  | Getting-started commands chưa copyable trong docs; ở 390px config block rộng 356px nhưng content scroll tới 481px, inline command wrap khó đọc.                                                                       | [#38](https://github.com/tinhtute/design/issues/38) |
| P2  | Props table cắt type union sau 80 ký tự (`MAX_TYPE_TEXT`) và không có cách mở/copy full type, làm API reference tưởng đầy đủ nhưng thiếu thông tin.                                                                   | [#39](https://github.com/tinhtute/design/issues/39) |

## Điểm đang tốt nên giữ

- Search palette có accessible name, trạng thái `No components found`, input nhận
  focus khi mở và focus quay về nút Search sau Escape.
- Trang không có horizontal overflow ở 320px/390px trong các route đã xem; sidebar
  mobile mở dạng overlay rõ ràng.
- Light/dark theme đều giữ chrome trung tính; accent cyan xuất hiện tiết chế.
- Code tab đã có install command copyable, link cấu hình registry, copy-for-agent
  và JSON catalog — đúng chất sản phẩm source-first.
- Docs desktop có table of contents; docs mobile có disclosure thay vì cố nhồi TOC.

## Giới hạn

- Chưa walk hết 72 catalog items và mọi popover/dialog/chart state.
- Chưa chạy lại full axe suite cho toàn bộ catalog trong audit này; repo đã có
  harness `pnpm --filter app a11y` và các sửa a11y trước đó.
- Chưa đo interaction latency hay profiling bằng thiết bị/network thật; số liệu
  payload là từ production HTML trên cùng máy.
- Không có Uizze MCP trả phí, nên không dùng được reference retrieval sâu hơn.

## Thứ tự đề xuất

1. #36 — giảm payload ban đầu vì ảnh hưởng toàn bộ showroom.
2. #35 — pilot Button với examples/states đầy đủ, rồi nhân pattern cho catalog.
3. #37 — unslop Dashboard vì đây là block “hero” dễ tạo ấn tượng AI-generic nhất.
4. #38 và #39 — hoàn thiện copyability và API reference sau khi information architecture ổn định.
