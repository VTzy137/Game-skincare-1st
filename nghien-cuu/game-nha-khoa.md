# Nha Khoa 3D

Mở [nha-khoa.html](../nha-khoa.html) bằng Edge hoặc Chrome có WebGL 2. Tệp này chạy ngoại tuyến. Game da liễu vẫn nằm ở [ban-choi-thu.html](../ban-choi-thu.html).

## Khám tự do

Game mở ở chế độ tự do. Chọn **Khám**, **Chăm sóc**, **Điều trị** hoặc **Thuốc** rồi chạm lên mặt, môi, lưỡi, lợi, khẩu cái hay từng răng. Kéo ngay để xoay hoặc giữ chổi, gạc hay cọ một lát rồi kéo qua nhiều vị trí. Mỗi lượt quét ghi nhận một lần mỗi vùng. Chạm rồi phóng to để xem vùng vừa chọn.

Chọn **+1 ngày** để theo dõi mảng bám, độ đỏ lợi, lớp phủ lưỡi và tình trạng da. Xem lại thay đổi trong **Lịch sử**. Các tình trạng phụ, điểm số và thời gian tác dụng do trò chơi quy ước. Phim dạng sơ đồ chỉ minh họa, không tái hiện cấu trúc chính xác của từng răng. Các sản phẩm chăm sóc là vật phẩm mô phỏng, không có liều dùng. Tham khảo cách phân nhóm công dụng trong [tài liệu của ADA](https://www.ada.org/resources/ada-library/oral-health-topics/toothpastes/).

[Trạng thái tự do](../game/nha-khoa/free.js) được lưu riêng theo bệnh nhân. Da sử dụng lại lớp chi tiết vi mô và hàm màu sắc tố từ trò chơi da liễu. Chọn **Theo ca** để chuyển sang chế độ hướng dẫn.

## Chơi theo ca

1. Chọn **Chọn ca** để xem chủ đề và lời kể của năm bệnh nhân. Mặc định bạn vào thẳng ca của Minh Anh.
2. Chọn **Khuôn mặt** để xem bệnh nhân há hoặc khép miệng. Chạm lên miệng để soi vùng đang khám hoặc chọn **Hàm trên** và **Hàm dưới**. Kéo để xoay, cuộn hoặc bấm + và − để thu phóng quanh răng đang khám. Phím D bật tắt đèn soi, L tăng độ phóng đại, Esc đặt lại góc nhìn hoặc đóng hộp thoại.
3. Chọn dụng cụ trên khay hoặc bấm phím số tương ứng. Giữ chuột hoặc ngón tay trên vòng xanh đến khi đầy. Có thể giữ phím cách thay thế. Chọn **Ẩn dấu** để tự tìm vị trí theo số răng. Bấm một răng khác để xem số và loại răng. Chọn **Chỉ răng** để bật lại vòng xanh.
4. Mở **Bệnh án** hoặc **Lịch sử** để đọc kết quả theo ngày. Khi có phim, mở **X-quang** hoặc **Phim** để xem lại. Trong ca tủy có thể chuyển giữa hai phim.
5. Chọn chẩn đoán, hoàn tất các thao tác, xử lý đơn mô phỏng rồi đặt lịch. Chọn **Đến ngày…** để chuyển thời gian. Bạn cũng có thể đóng phiếu hẹn, chuyển ca và quay lại sau.
6. Chọn **Ban đầu** để xem lại hàm trước điều trị ở cùng góc nhìn, rồi chọn **Hiện tại**. Chọn **So sánh** để xem đồng thời hai hàm trước và sau, cùng hai phim nếu có. Kết ca sau khi đã kiểm tra lại. Mỗi lượt sai mất 5 trong 100 điểm. Chọn sai thuốc không cấp thuốc và không chuyển bước.

Dữ liệu lưu riêng từng ca trong localStorage của trình duyệt, khóa `clinic.dental.v1`. Chế độ riêng tư, chặn lưu trữ hoặc di chuyển tệp HTML có thể làm mất quyền truy cập vào tiến trình cũ.

## Năm ca đã chơi được

| Chủ đề | Dấu hiệu và quyết định trong kịch bản | Thao tác nổi bật | Ngày trong game nếu hẹn đúng |
|---|---|---|---|
| Sâu răng • Minh Anh | Ê khi lạnh, lỗ ở răng 46, phim cánh cắn | Đê cao su, tay khoan, cây trám, đèn quang trùng hợp, giấy cắn | 1 → 15 |
| Viêm lợi • Quốc Bảo | Chảy máu khi chải răng, khám lợi, không cần phim mới trong ca này | Cây đo túi nha chu, máy cạo vôi và chổi đánh bóng lần lượt trên 41, 31, 42 | 1 → 22 |
| Bảo vệ men • Thu Hà | Đốm trắng trên răng 33, bề mặt còn nguyên, có phim cũ | Làm sạch, cọ phủ véc-ni fluor, so sánh bề mặt về sau | 1 → 91 |
| Điều trị tủy • Đức Minh | Đau tự phát ở răng 36, thử lạnh và đối chiếu phim quanh chóp | Trâm nội nha, trám tạm, đơn giảm đau giả lập, trám bít, đối chiếu phim, phục hồi và đánh giá lại | 1 → 8 → 38 |
| Mất nhiều răng • Văn Hùng | Khó nhai, còn 5 răng trên và 6 răng dưới, phim toàn cảnh minh họa | Lấy dấu, thử hàm tháo lắp bán phần hai hàm, kiểm tra độ khít và khớp cắn | 1 → 22 → 29 |

Lịch trên là **tham số thiết kế game**, không phải lịch khám khuyến nghị. Mỗi phiếu hẹn cho ba khoảng thời gian. Hẹn sớm dẫn tới kiểm tra sơ bộ và một lịch bổ sung vào ngày dự kiến. Hẹn muộn thêm bước cập nhật tình trạng ngay đầu buổi. Thời gian thay đổi lịch và điểm, không dự đoán tốc độ lành bệnh. Năm bệnh nhân, lời kể, phim và đáp án đều hư cấu.

## Khảo sát tính năng và giới hạn mô phỏng

| Cơ sở tham khảo | Đưa vào bản chơi | Giới hạn |
|---|---|---|
| [ADA về chỉ định X-quang](https://www.ada.org/resources/ada-library/oral-health-topics/x-rays-radiographs) nhấn mạnh khám lâm sàng và nhu cầu riêng của bệnh nhân trước khi chụp. | Ba ca có thao tác chụp. Phim đã chụp lưu trong hồ sơ. | Phim là hình vẽ SVG minh họa, phim khu trú có khoanh vùng cần đọc. Không mô phỏng thông số phát tia. |
| [NIDCR về sâu răng](https://www.nidcr.nih.gov/health-info/tooth-decay) và [trám răng](https://www.nidcr.nih.gov/health-info/dental-fillings) phân biệt tổn thương sớm với lỗ sâu. [King’s College Hospital](https://www.kch.nhs.uk/wp-content/uploads/2023/01/3264-Having-Your-Tooth-Filled-2025_v1_FINAL.pdf) minh họa đèn chiếu vật liệu. | Hai ca khác nhau cho mất khoáng và lỗ sâu. Người chơi nhìn thấy thay đổi bề mặt răng. | Chọn sẵn vật liệu. Gây tê, dán dính, kiểm soát ẩm và nhiều thao tác chuyên môn được lược giản. |
| [NIDCR về bệnh lợi](https://www.nidcr.nih.gov/health-info/gum-disease) và [MouthHealthy của ADA](https://www.mouthhealthy.org/all-topics-a-z/scaling-and-root-planing) mô tả thăm khám, mảng bám và làm sạch chuyên nghiệp. | Rãnh lợi được kiểm tra ở cả hai lần. Cao răng thay đổi riêng từng vị trí. | Chưa có biểu đồ đo túi theo từng mặt răng hay mô hình tiêu xương. |
| [AAE về điều trị nội nha](https://www.aae.org/patients/root-canal-treatment/what-is-a-root-canal/root-canal-explained/) và [NHS về điều trị tủy](https://www.nhs.uk/tests-and-treatments/root-canal-treatment/) mô tả cách ly, làm sạch, đóng kín và khả năng có trám tạm giữa các buổi. | Lưu trạng thái trám tạm và hai phim. Khi tái khám, lời kể và nhiệm vụ thay đổi. | Kịch bản chọn một phương án đã duyệt. Không mô phỏng giải phẫu từng ống tủy, chiều dài làm việc hay kỹ thuật thao tác thật. |
| [ADA về kháng sinh](https://www.ada.org/resources/research/science/evidence-based-dental-research/antibiotics-for-dental-pain-and-swelling/) và [đánh giá đau răng](https://www.ada.org/infographics/acute-dental-pain/index.html) phân biệt xử lý nguyên nhân, kiểm soát đau và đánh giá bệnh sử. | Ba lựa chọn gồm không kê, giảm đau giả lập, kháng sinh. Không ca nào trong năm hồ sơ này duyệt kháng sinh. | Không có tên thương mại, hoạt chất cụ thể, liều hay cách dùng. Không suy rộng đáp án trong game ra người bệnh thật. |
| [NHS về hàm giả](https://www.nhs.uk/tests-and-treatments/dentures/) và [Cambridge University Hospitals về kiểm tra sau lắp](https://www.cuh.nhs.uk/patient-information/denture-care-looking-after-your-dentures/) mô tả phục hình tháo lắp và theo dõi quá trình thích nghi. | Lấy dấu, chờ labo, thử hàm, kiểm tra lại. | Ca hư cấu sử dụng hàm tháo lắp. Chưa mô phỏng implant, móc và khung hàm theo thông số cá nhân. |
| [Giải phẫu khoang miệng, NCBI Bookshelf](https://www.ncbi.nlm.nih.gov/sites/books/NBK545271/) và [GNM Head của Google](https://huggingface.co/google/gnm-v4) là cơ sở tham khảo cho kết cấu mặt và mô mềm. | Mặt, môi, miệng, lưỡi, khẩu cái, lợi và 28 vị trí răng. Da, tóc, mạch màu niêm mạc và độ bóng tạo bằng mã. | Góc trong miệng là chế độ quan sát riêng. Răng và mô mềm được tham số hóa, không dựng từ dữ liệu chụp y tế của người thật. Chưa có răng khôn. |

Ảnh tham khảo do người chơi gửi được dùng để định hướng góc nhìn và cách bố trí bảng đối chiếu hai hàm. Các ảnh trong bảng do game dựng từ trạng thái của ca. Không đưa ảnh hoặc logo phòng khám vào tệp phát hành. Điểm đau và diễn tiến chỉ là lời kể trong kịch bản. Các thay đổi như đỏ lợi và đốm trắng được minh họa trên bề mặt, không phải kết quả tiên lượng y khoa.

## Hướng mở rộng chưa triển khai

- **Khám theo ca**. Bổ sung nhiều răng nghi ngờ vào cùng một bài chẩn đoán có chấm điểm.
- **Nha chu**. Biểu đồ sáu vị trí mỗi răng, so sánh lần đo, phân biệt ca viêm lợi với ca cần chuyển chuyên khoa.
- **Phục hình**. Thêm ca răng nứt, phục hình tạm, mô hình labo và tiếp xúc động giữa hai hàm khi nhai.
- **Quản lý phòng khám**. Lịch chung nhiều bệnh nhân, đổi hẹn, chuẩn bị và xử lý khay dụng cụ. Hiện mỗi hồ sơ có đồng hồ riêng.
- **Độ chân thực**. Dụng cụ và ngón tay đeo găng 3D hiện di chuyển theo quỹ đạo đặt trước. Gương hiển thị hình phóng đại lật ngang của vùng đích. Có thể bổ sung hướng đặt dụng cụ và phản hồi lực. Cần nha sĩ thẩm định nội dung trước khi dùng cho đào tạo.

## Phát triển

Trong thư mục `game`, chạy `npm ci` nếu chưa có thư viện. Chạy `npm run dev` rồi mở đường dẫn `/nha-khoa/`. Chạy `npm run dental` để xuất lại tệp HTML độc lập. Lệnh `npm run web` vẫn xuất game da liễu.

- [Kịch bản và lịch hẹn](../game/nha-khoa/cases.js) dùng bộ trạng thái riêng, tái sử dụng lớp lưu trữ của game da liễu.
- [Công cụ tạo đầu](../game/tools/face/dental_head.py) tạo `game/nha-khoa/head.bin` từ GNM bằng Python, NumPy và SciPy. Tệp này chứa hình học và mặt nạ đã xử lý cho năm khuôn mặt, cùng biến dạng khép hàm, mở mắt và đường viền mí. [Mắt và lông mi](../game/nha-khoa/eyes.js) bám theo viền mí riêng của từng người. Mô hình tự chớp mắt khi nhìn toàn mặt, trừ khi trình duyệt bật giảm chuyển động. Để tạo lại từ thư mục gốc, chạy `python game/tools/face/dental_head.py` rồi xuất lại HTML. Giấy phép Apache 2.0 và mô tả thay đổi có trong HTML.
- [Bàn tay và dụng cụ](../game/nha-khoa/instruments.js) dùng mô hình ngón tay của game da liễu. Khi thả sớm, bề mặt trở về trạng thái ban đầu của thao tác.
- [Cung răng và lợi](../game/nha-khoa/dentition.js) có 14 răng mỗi hàm, bỏ răng khôn. Múi và rãnh mặt nhai được dựng bằng hàm toán học, tham khảo sơ đồ răng hàm lớn thứ nhất [hàm dưới](https://mhcc.pressbooks.pub/app/uploads/sites/33/2021/09/4.15-Drawing-mandibular-1st-molar.pdf) và [hàm trên](https://mhcc.pressbooks.pub/app/uploads/sites/33/2021/09/4.15-Drawing-max-1st-molar.pdf) của Mt. Hood Community College. Hình học chỉ thể hiện phần thân răng lộ ra khi khám. Màu men, độ xoay và độ mòn được giữ nhất quán giữa các lần hẹn.
- [Bề mặt mô](../game/nha-khoa/patient.js) có nhú lưỡi, mao mạch và lớp phản sáng ẩm. Đầu lưỡi rụt nhẹ khi thao tác hàm dưới theo chuyển động đặt trước. [Bóng tiếp xúc](../game/nha-khoa/occlusion.js) tính từ độ sâu hình ảnh tại góc đang xem.
- [Mô hình hàm](../game/nha-khoa/jaw.js) tạo lưới từ các mặt tham số, dùng ánh sáng môi trường phòng khám có sẵn. [Biểu tượng dụng cụ và chân dung](../game/nha-khoa/art.js) cùng [phim](../game/nha-khoa/film.js) được vẽ bằng mã. Không lấy ảnh bệnh nhân. Thông báo giấy phép MIT của Three.js nằm trong HTML.
- `node --test tests/dental.test.js tests/dental-model.test.js tests/dental-free.test.js` kiểm tra lưới răng, chuyển động mí mắt, luồng ca, ngày hẹn, chấm điểm và trạng thái lưu. `node tools/dental-check.mjs` chạy trình duyệt Edge ẩn trên bản HTML vừa xuất và lưu ảnh trong `game/out/dental/`.
