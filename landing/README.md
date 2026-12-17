# Landing Đăng ký sớm – Gun Gà ZL (prototype HTML)

URL chính thức: https://gungazl.vplay.vn/dangkysom · Public dự kiến 05/01/2027.
Mở `index.html` bằng trình duyệt (nên chạy qua web server tĩnh, ví dụ `python -m http.server`). Web ≥ 901px, mobile web ≤ 900px.

## Cập nhật 17/12/2026 (v8 – góp ý 17/12)
| Hạng mục | Thay đổi |
|---|---|
| Mời bạn | Đổi “Share code” → **Share link**: nút “Lấy link” mở popup link landing `https://gungazl.vplay.vn/dangkysom?ref=<mã>` + Copy link (+ Chia sẻ trên điện thoại), “Hôm nay x/5 bạn”. Bạn bè đăng nhập landing **lần đầu** qua link → người mời +20 điểm (tối đa 5 bạn/ngày). **Bỏ hoàn toàn** popup nhập code mời khi đăng nhập. |
| Đập lu | **Bỏ Lịch sử đập lu**; giftcode xem lại bằng nút “Xem quà” dưới lu. Lu theo Figma: nhãn NGÀY n đậm, lu đã nhận ngả nâu + tick xanh, lu tương lai mờ, lu bỏ lỡ xám. Popup quà ngày responsive (mobile: art nằm trên, khung tự giãn – không tràn). |
| Thanh tải game | Web: tab “TẢI GAME” để thu gọn / mở thanh (nhớ lựa chọn). Mobile: mở bằng nút TẢI GAME, đóng bằng nút X hoặc chạm ra ngoài. |
| Cuộn trang | Máy tính: lăn chuột / PageDown / ↓ → section kế tiếp hiện trọn màn hình; cuộn lên → về hẳn section phía trên. Mobile: scroll-snap nhẹ. Các khối xuất hiện dần khi section vào màn (cuộn xuống trồi lên, cuộn lên rơi xuống), chạy lại mỗi lần vào section. |
| Animation art | 5 art trang trí (cô gái cưỡi cá mập, cô gái hồng, cướp biển, cô gái mèo, chàng tóc đỏ) tách khỏi nền để lơ lửng nhẹ; nhân vật hero, art màn bắt đầu minigame, bục top 1, art BXH trống chuyển động nhẹ. |
| Nhiệm vụ | Bố cục theo Figma Frame 4 (thanh điểm, bảng điểm, hàng 968×83 cách 92, nút đỏ “Nhận điểm”/xám “Đã nhận”), nút Lịch sử kích thước Figma. |
| Minigame | Khung + nền chiến trường từ Figma (“Khung Game 1”), sprite đầu gà/túi quà xuất 2x. Màn bắt đầu/thua đúng Figma 58/60/62/63/64 (nút lục giác đỏ, không phủ tối, ẩn túi quà trên nền). Ô điểm chỉ hiện khi đang chơi. Trúng Quỷ Tím: khói tím “BÙM!” phủ túi quà ~0,9s rồi hiện kết quả. |
| Mốc quà | Thẻ hiện **ảnh quà** (đang là ảnh minh hoạ `gift-1..5.svg`, thay bằng ảnh item chính thức khi VH gửi). Đã nhận: thẻ xám + “Đã nhận”; chưa đủ điểm: thẻ mờ; bảng điểm mốc không xám. Nhận quà thành công dùng popup chi tiết quà. |
| BXH | Bảng theo Figma (STT · Nhân vật · Điểm, hàng kem, My rank vàng). Bỏ dòng “BXH chốt lúc… cập nhật… lần tới sau…”. **Chỉ có ≤ 3 người chơi** (hoặc chưa có ai): ẩn bảng, hiện art Ô Kê Chan & Én như Frame 8. |
| Footer | Chỉ còn “© 2026 Vlive · Vplay”. |

## Cập nhật 16/12/2026 (biên bản họp 15/12 + Figma S001)
| Màn | Thay đổi |
|---|---|
| Chung | Title, description, canonical, Open Graph/Twitter, favicon 48×48 (từ Figma). Ảnh share đang là **ảnh tạm** `assets/img/share-tam.jpg` – chờ ảnh anh Big. Đăng nhập **giả lập** (bấm Đăng nhập là vào ngay, không chuyển trang Vplay). |
| Màn 1 | Nút ĐĂNG NHẬP góc phải; sau đăng nhập: hộp tài khoản (tên che giữa, nút thoát, tổng điểm). Thể lệ chuyển xuống cuối thanh tải game (web) / trong nút TẢI GAME (mobile). Bỏ nút Đăng ký sớm. Big Daddy chạy quanh màn, bấm vào thì biến mất, tải lại trang hiện lại. Hiệu ứng gà bắn nhau giữ nguyên. |
| Màn 2 | 7 lu (web 4+3, mobile 2 cột). Nút nhỏ dưới lu: “Đập lu” (hôm nay), “Xem quà” (đã nhận). Popup đập lu thành công / bạn đã nhận có giftcode + Copy. Nút Lịch sử đập lu (Ngày nhận, Giftcode + Copy, Thời gian nhận). Lu đã đập không mở lại, chỉ xem lại quà. |
| Màn 3 | Lịch sử nhận điểm: cột Thời gian dd/mm/yyyy hh:mm:ss, nút Xác nhận. |
| Màn 4 | Bỏ lượt chơi trong khung; điểm lượt ở góc trên trái khung. Nút Hướng dẫn. Màn bắt đầu: còn lượt / hết lượt (nút xám) / khách (Đăng nhập ngay). Màn thua: còn lượt (Chơi tiếp) / hết lượt (Chơi tiếp xám). Đạt 200 điểm: Chiến thắng. |
| Màn 5 | Nút Lịch sử đổi quà (Tên quà, Giftcode + Copy → Đã copy, Thời gian). Mỗi mốc nhận 1 lần, không trừ điểm. Bấm thẻ đã nhận → popup chi tiết quà; chưa nhận + đủ điểm → nhận luôn; chưa đủ → chi tiết + điều kiện. Mobile: thanh mốc + thẻ quà kéo ngang, hiển thị tối đa 2 thẻ. Bảng quà mới (Cốc giữ nhiệt 20, Áo bóng chày 20, quà ingame 10.000 / 5.000 / 10). |
| Màn 6 | Chưa có người chơi: bục trống + art Ô Kê Chan & Én thay bảng. Ô cuối luôn là My rank; ẩn khi chưa đăng nhập. Quà top 1: Loa JBL. |

## Nút DEMO (góc dưới)
Đổi ngày (1–7), +1.000 điểm, giả lập 1 bạn đăng nhập qua link mời, sang ngày mới, BXH đầy đủ → 3 người → chưa có ai, xoá dữ liệu. Mở link có `?ref=ABC123` rồi đăng nhập để thử luồng vào bằng link mời.

## Chưa có trong Figma (đã tự dựng theo mẫu sẵn có – cần design xác nhận)
- Popup **Mời bạn bè (link)** – dựng theo khung popup chung.
- Popup **Nhận quà mốc thành công** – dùng mẫu Chi tiết quà (Frame 68) thêm dòng “Nhận quà thành công!”.
- Tab thu gọn thanh tải game (web).
- Màn **Chiến thắng** khi đạt 200 điểm (dùng banner Chiến thắng cũ).
- Ảnh quà mốc: ảnh minh hoạ, chờ ảnh item chính thức.
