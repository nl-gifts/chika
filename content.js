// ============================================================
//  NỘI DUNG TRANG SINH NHẬT CHIKA — chỉ cần sửa file này
//  Chỉ sửa chữ nằm giữa dấu ngoặc kép "...". Lưu xong chờ 1–2 phút
//  rồi tải lại trang web là thấy thay đổi.
// ============================================================
window.CONTENT = {
  name: "Chika",
  nickname: "The November Girl",
  // Không ghi ngày cụ thể — chỉ ghi tháng
  dateText: "November 2026",

  // Mật khẩu ở màn hình đầu (năm cả nhóm gặp nhau ở Hà Lan)
  password: "2025",
  passwordQuestion: "What year did we first meet in the beautiful Netherlands?",

  // Câu cảm ơn ở phần đầu trang
  thankYou: "To our quiet but oh-so-loving, warm and adorable Chika Chan!!!! We love you.",

  // Ảnh hình đầu mèo: cứ tải ảnh vào thư mục "photos" trên GitHub là web tự hiện.
  // 4 ảnh nổi bật luôn nằm ở 4 ô lớn (2 mắt + 2 má của chú mèo).
  // Ví dụ: "photos/moment05.jpg"
  featuredPhotos: ["photos/chika02.jpg", "photos/chika03.jpg", "photos/chika04.jpg", "photos/chika06.jpg"],

  // (Danh sách dự phòng khi web không đọc được thư mục photos)
  photos: ["photos/chika01.jpg", "photos/chika02.jpg", "photos/chika03.jpg", "photos/chika04.jpg", "photos/chika05.jpg", "photos/chika06.jpg", "photos/chika07.jpg", "photos/chika08.jpg"],

  // Mỗi người bạn = một khung cửa sổ trong phòng + một trang riêng.
  //  id      : tên ngắn, không dấu, không khoảng trắng (dùng làm link)
  //  name    : tên hiển thị
  //  label   : chữ trên nhãn dưới khung cửa sổ
  //  sticker : ảnh sticker (thư mục stickers)
  //  moreStickers: (không bắt buộc) thêm sticker trang trí trên trang riêng
  //  videos  : video tải thẳng lên thư mục videos (mỗi file < 100MB)
  //  youtube : link YouTube (để chế độ "Không công khai")
  //  wish    : lời chúc viết (mỗi đoạn trong một cặp ngoặc kép)
  // Ô cửa sổ còn trống sẽ có mèo ló vào 🐱
  people: [
    { id: "intan",   name: "Intan",   label: "Intan",   sticker: "stickers/intan.webp",
      videos: [], youtube: [], wish: [] },
    { id: "amber",   name: "Amber",   label: "Amber",   sticker: "stickers/amber.webp",
      videos: ["videos/amber.mp4"], youtube: [], wish: [] },
    { id: "dabin",   name: "Dabin",   label: "Dabin",   sticker: "stickers/dabin.webp",
      moreStickers: ["stickers/dabin-2.webp", "stickers/dabin-3.webp"],
      videos: ["videos/dabin.mp4"], youtube: [], wish: [] },
    { id: "dino",    name: "Dino",    label: "Dino",    sticker: "stickers/dino.webp",
      videos: ["videos/dino.mp4?v=2"], youtube: [], wish: [] },
    { id: "sabrina", name: "Sabrina", label: "Sabrina", sticker: "stickers/sabrina.webp",
      videos: ["videos/sabrina.mp4"], youtube: [], wish: [] },
    { id: "evelyn",  name: "Evelyn",  label: "Evelyn",  sticker: "stickers/evelyn.webp",
      videos: ["videos/evelyn.mp4"], youtube: [], wish: [] },
    { id: "sua",     name: "Sua",     label: "Sua",     sticker: "stickers/sua.webp",
      videos: ["videos/sua.mp4"], youtube: [], wish: [] }
  ],

  // Sổ lưu bút (Google Form + Google Sheet). Dán 2 link vào đây:
  //  prefilledLink: link "Get pre-filled link" của Google Form, điền sẵn
  //                 PAGE, ID, NAME, MESSAGE, REPLY vào 5 câu hỏi
  //  sheetLink    : link Google Sheet chứa câu trả lời (đã chia sẻ "Anyone with the link")
  guestbook: {
    prefilledLink: "",
    sheetLink: ""
  },

  // Câu hiện ở trang riêng của người chưa có video
  noVideoText: "We wanted our loving words to reach you in person. Afterwards, we will capture those moments and keep them right here.",

  repo: "nl-gifts/chika"
};
