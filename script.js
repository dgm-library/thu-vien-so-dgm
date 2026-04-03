document.addEventListener("DOMContentLoaded", function() {

    // ==========================================
    // 0. TẠO POPUP ĐĂNG KÝ MƯỢN SÁCH TỰ ĐỘNG BẰNG JS
    // ==========================================
    function createBorrowModal() {
        if (document.getElementById("borrowBookModal")) return;

        const modalHTML = `
        <div class="modal fade" id="borrowBookModal" tabindex="-1" aria-labelledby="borrowBookLabel" aria-hidden="true">
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header text-white" style="background-color: #004b87;">
                        <h5 class="modal-title fw-bold" id="borrowBookLabel"><i class="fa-solid fa-pen-to-square me-2"></i>Đăng ký mượn sách</h5>
                        <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
                    </div>
                    <div class="modal-body">
                        <form id="borrowForm">
                            <div class="mb-3">
                                <label class="form-label fw-bold text-muted">Tên sách:</label>
                                <input type="text" class="form-control bg-light fw-bold" id="borrowBookTitle" readonly>
                            </div>
                            <div class="mb-3">
                                <label class="form-label fw-bold text-muted">Tác giả:</label>
                                <input type="text" class="form-control bg-light" id="borrowBookAuthor" readonly>
                            </div>
                            <div class="mb-3">
                                <label class="form-label">Họ và tên <span class="text-danger">*</span></label>
                                <input type="text" class="form-control" id="borrowName" required placeholder="Nhập họ và tên...">
                            </div>
                            <div class="row">
                                <div class="col-md-6 mb-3">
                                    <label class="form-label">Số điện thoại <span class="text-danger">*</span></label>
                                    <input type="tel" class="form-control" id="borrowPhone" required placeholder="Nhập số điện thoại...">
                                </div>
                                <div class="col-md-6 mb-3">
                                    <label class="form-label">Email</label>
                                    <input type="email" class="form-control" id="borrowEmail" placeholder="Nhập email...">
                                </div>
                            </div>
                            <div class="mb-3">
                                <label class="form-label">Địa chỉ</label>
                                <input type="text" class="form-control" id="borrowAddress" placeholder="Nhập địa chỉ nhà...">
                            </div>
                            <div class="mb-3">
                                <label class="form-label">Ngày lấy sách <span class="text-danger">*</span></label>
                                <input type="date" class="form-control" id="borrowDate" required>
                            </div>
                            <button type="submit" class="btn text-white w-100 fw-bold mt-2" style="background-color: #004b87; padding: 12px;">XÁC NHẬN ĐĂNG KÝ</button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
        `;
        document.body.insertAdjacentHTML('beforeend', modalHTML);

        // XỬ LÝ LƯU FORM ĐĂNG KÝ VÀO ADMIN (LOCALSTORAGE)
        document.getElementById("borrowForm").addEventListener("submit", function(e) {
            e.preventDefault();
            let borrowDate = document.getElementById("borrowDate").value;
            let dateParts = borrowDate.split('-'); 
            let formattedDate = `${dateParts[2]}/${dateParts[1]}/${dateParts[0]}`; 

            let now = new Date();
            let timeString = now.toLocaleTimeString('vi-VN') + ' ' + now.toLocaleDateString('vi-VN');

            // Tạo Object dữ liệu đăng ký mượn sách
            let newBorrow = {
                title: document.getElementById("borrowBookTitle").value,
                author: document.getElementById("borrowBookAuthor").value,
                name: document.getElementById("borrowName").value,
                phone: document.getElementById("borrowPhone").value,
                email: document.getElementById("borrowEmail").value || "Không cung cấp",
                address: document.getElementById("borrowAddress").value || "Không cung cấp",
                date: formattedDate,
                time: timeString,
                status: "Chờ lấy sách"
            };

            // Lưu vào dgm_borrows
            let borrowsDB = JSON.parse(localStorage.getItem("dgm_borrows")) || [];
            borrowsDB.unshift(newBorrow); // Thêm lên đầu danh sách
            localStorage.setItem("dgm_borrows", JSON.stringify(borrowsDB));

            alert(`Bạn đã đăng ký mượn sách thành công vui lòng đến trực tiếp quầy thủ thư tại thư viện DGM (1 Đ. Võ Văn Ngân, Linh Chiểu, Thủ Đức, Hồ Chí Minh) vào ngày ${formattedDate} để lấy sách nhé!`);
            
            let borrowModalEl = document.getElementById("borrowBookModal");
            let modalInstance = bootstrap.Modal.getInstance(borrowModalEl);
            if(modalInstance) modalInstance.hide();
            this.reset();
        });
    }

    // Hàm mở Modal đăng ký (Public ra window)
    window.openBorrowModal = function(title, author) {
        let bookModalEl = document.getElementById('bookDetailModal');
        if(bookModalEl) {
            let bookModalInstance = bootstrap.Modal.getInstance(bookModalEl);
            if(bookModalInstance) bookModalInstance.hide(); 
        }

        document.getElementById("borrowBookTitle").value = title;
        document.getElementById("borrowBookAuthor").value = author;

        let currentUser = JSON.parse(localStorage.getItem("dgm_current_user"));
        if(currentUser) {
            document.getElementById("borrowName").value = currentUser.fullName || "";
            document.getElementById("borrowPhone").value = currentUser.phone || "";
            document.getElementById("borrowEmail").value = currentUser.email || "";
            document.getElementById("borrowAddress").value = ""; 
            document.getElementById("borrowDate").value = ""; 
        }

        let borrowModal = new bootstrap.Modal(document.getElementById("borrowBookModal"));
        borrowModal.show();
    };

    createBorrowModal(); 

    // ==========================================
    // 1. CƠ SỞ DỮ LIỆU TÀI KHOẢN VÀ UI CHUNG
    // ==========================================
    const defaultUsers = [
        { username: "dgmadmin", fullName: "Quản trị viên DGM", email: "admin@dgm.vn", password: "dgmprivate" },
        { username: "mip_ecommerce", fullName: "Míp", email: "mip.ecommerce@hcmute.edu.vn", password: "123456" },
        { username: "nva_it", fullName: "Nguyễn Văn An", email: "an.nv@hcmute.edu.vn", password: "123456" }
    ];

    let currentDB = JSON.parse(localStorage.getItem("dgm_users"));
    if (!currentDB || currentDB.length === 0 || !currentDB.find(u => u.username === "dgmadmin")) {
        localStorage.setItem("dgm_users", JSON.stringify(defaultUsers));
    }

    const togglePasswordBtns = document.querySelectorAll('.toggle-password');
    togglePasswordBtns.forEach(function(btn) {
        btn.addEventListener('click', function() {
            let targetId = this.getAttribute('data-target');
            let inputField = document.getElementById(targetId);
            let icon = this.querySelector('i');
            if (inputField.type === "password") {
                inputField.type = "text"; icon.classList.replace("fa-eye", "fa-eye-slash");
            } else {
                inputField.type = "password"; icon.classList.replace("fa-eye-slash", "fa-eye");
            }
        });
    });

    const adminFooterLinks = document.querySelectorAll('a[href="admin.html"]');
    adminFooterLinks.forEach(link => link.parentElement.style.display = "none");

    function updateUI_LoggedIn(userObj) {
        document.getElementById("accountName").innerText = userObj.fullName;
        document.getElementById("menuLogin").style.display = "none";
        document.getElementById("menuRegister").style.display = "none";
        document.getElementById("menuLogout").style.display = "block";
        if(document.getElementById("menuProfile")) document.getElementById("menuProfile").style.display = "block";
        if(document.getElementById("sidebarAccountName")) document.getElementById("sidebarAccountName").innerText = userObj.fullName;
        if (userObj.username === "dgmadmin") adminFooterLinks.forEach(link => link.parentElement.style.display = "block");
    }

    const currentUser = JSON.parse(localStorage.getItem("dgm_current_user"));
    if (currentUser) updateUI_LoggedIn(currentUser);
    else if(document.getElementById("menuProfile")) document.getElementById("menuProfile").style.display = "none";

    const loginForm = document.getElementById("loginForm");
    if(loginForm) {
        loginForm.addEventListener("submit", function(e) {
            e.preventDefault();
            const inputUsername = document.getElementById("loginUsername").value.trim();
            const inputPassword = document.getElementById("loginPassword").value;
            const loginError = document.getElementById("loginError");
            let usersDB = JSON.parse(localStorage.getItem("dgm_users")) || [];
            let foundUser = usersDB.find(u => (u.username === inputUsername || u.email === inputUsername) && u.password === inputPassword);
            if(!foundUser) { loginError.style.display = "block"; document.getElementById("loginPassword").classList.add("is-invalid"); return; }
            loginError.style.display = "none"; document.getElementById("loginPassword").classList.remove("is-invalid");
            localStorage.setItem("dgm_current_user", JSON.stringify(foundUser));
            alert("Đăng nhập thành công! Chào mừng " + foundUser.fullName);
            updateUI_LoggedIn(foundUser);
            document.querySelector('#loginModal .btn-close').click();
        });
    }

    const loginPasswordInput = document.getElementById("loginPassword");
    if(loginPasswordInput) {
        loginPasswordInput.addEventListener("input", function() {
            document.getElementById("loginError").style.display = "none"; this.classList.remove("is-invalid");
        });
    }

    const registerForm = document.getElementById("registerForm");
    if(registerForm) {
        registerForm.addEventListener("submit", function(e) {
            e.preventDefault();
            const email = document.getElementById("regEmail").value.trim();
            const name = document.getElementById("regName").value.trim();
            const phone = document.getElementById("regPhone").value.trim();
            const pass = document.getElementById("regPassword").value;
            const confirmPass = document.getElementById("regConfirm").value;
            const errorMsg = document.getElementById("passwordError");

            if(pass !== confirmPass) { errorMsg.innerText = "Mật khẩu không khớp!"; errorMsg.style.display = "block"; document.getElementById("regConfirm").classList.add("is-invalid"); return; }
            let usersDB = JSON.parse(localStorage.getItem("dgm_users")) || [];
            if (usersDB.find(u => u.email === email)) { errorMsg.innerText = "Email này đã được đăng ký!"; errorMsg.style.display = "block"; document.getElementById("regConfirm").classList.add("is-invalid"); return; }
            
            errorMsg.style.display = "none"; document.getElementById("regConfirm").classList.remove("is-invalid");
            usersDB.push({ username: email, fullName: name, email: email, phone: phone, password: pass });
            localStorage.setItem("dgm_users", JSON.stringify(usersDB));
            alert("Chúc mừng bạn đã đăng ký tài khoản thành công!");
            document.getElementById("registerForm").reset();
            document.querySelector('#registerModal .btn-close').click();
            setTimeout(() => { new bootstrap.Modal(document.getElementById("loginModal")).show(); }, 500);
        });
    }

    const regConfirm = document.getElementById("regConfirm");
    if(regConfirm) regConfirm.addEventListener("input", function() { document.getElementById("passwordError").style.display = "none"; this.classList.remove("is-invalid"); });

    const btnLogout = document.getElementById("btnLogout");
    if(btnLogout) {
        btnLogout.addEventListener("click", function(e) {
            e.preventDefault();
            if(confirm("Bạn có chắc chắn muốn đăng xuất không?")) {
                localStorage.removeItem("dgm_current_user");
                document.getElementById("accountName").innerText = "Tài khoản";
                document.getElementById("menuLogin").style.display = "block";
                document.getElementById("menuRegister").style.display = "block";
                document.getElementById("menuLogout").style.display = "none";
                if(document.getElementById("menuProfile")) document.getElementById("menuProfile").style.display = "none";
                adminFooterLinks.forEach(link => link.parentElement.style.display = "none");
                alert("Bạn đã đăng xuất thành công.");
                if (window.location.href.includes("admin.html") || window.location.href.includes("thong-tin-tai-khoan.html")) window.location.href = "index.html";
            }
        });
    }

    const forgotForm = document.getElementById("forgotForm");
    if(forgotForm) {
        forgotForm.addEventListener("submit", function(e) {
            e.preventDefault(); alert(`Yêu cầu khôi phục mật khẩu đã được gửi đến: ${document.getElementById("forgotEmail").value}`); document.querySelector('#forgotPasswordModal .btn-close').click();
        });
    }

    const searchForm = document.getElementById("heroSearchForm");
    const searchInput = document.getElementById("mainSearchInput");
    const searchError = document.getElementById("searchError");
    if(searchForm) {
        searchForm.addEventListener("submit", function(event) {
            event.preventDefault(); 
            if (searchInput.value.trim() === "") { searchError.style.display = "block"; searchInput.classList.add("is-invalid"); } 
            else { searchError.style.display = "none"; searchInput.classList.remove("is-invalid"); alert("Đang tìm kiếm tài liệu với từ khóa: '" + searchInput.value.trim() + "'"); event.target.submit(); }
        });
    }
    if(searchInput) searchInput.addEventListener("input", function() { searchError.style.display = "none"; this.classList.remove("is-invalid"); });

    const btnScrollTop = document.getElementById("btnScrollTop");
    window.addEventListener("scroll", function() { if (window.scrollY > 300) btnScrollTop.style.display = "block"; else btnScrollTop.style.display = "none"; });
    if(btnScrollTop) btnScrollTop.addEventListener("click", function() { window.scrollTo({ top: 0, behavior: "smooth" }); });

    const feedbackForm = document.getElementById("feedbackForm");
    if (feedbackForm) {
        feedbackForm.addEventListener("submit", function(e) {
            e.preventDefault(); 
            const newFeedback = { name: document.getElementById("fbName").value.trim(), phone: document.getElementById("fbPhone").value.trim(), email: document.getElementById("fbEmail").value.trim() || "Không cung cấp", address: document.getElementById("fbAddress").value.trim() || "Không cung cấp", content: document.getElementById("fbContent").value.trim(), time: new Date().toLocaleTimeString('vi-VN') + ' ' + new Date().toLocaleDateString('vi-VN') };
            let feedbacksDB = JSON.parse(localStorage.getItem("dgm_feedbacks")) || [];
            feedbacksDB.push(newFeedback); localStorage.setItem("dgm_feedbacks", JSON.stringify(feedbacksDB));
            alert(`Cảm ơn bạn ${newFeedback.name} đã gửi góp ý!\nChúng tôi đã ghi nhận ý kiến của bạn.`); feedbackForm.reset();
        });
    }

    // ==========================================
    // 2. DATA 67 CUỐN SÁCH VÀ AUTOCOMPLETE MODAL
    // ==========================================
    const badge_vanhoc = '<span class="badge bg-primary">Văn học</span>';
    const badge_kinhte = '<span class="badge bg-warning text-dark">Kinh tế</span>';
    const badge_congnghe = '<span class="badge bg-info text-dark">Công nghệ</span>';
    const badge_kynang = '<span class="badge text-white" style="background-color: #fd7e14;">Kỹ năng sống</span>';
    
    const badge_digital = '<span class="badge bg-success"><i class="fa-solid fa-cloud-arrow-down me-1"></i>Tài liệu số</span>';
    const badge_book = '<span class="badge bg-secondary"><i class="fa-solid fa-book me-1"></i>Sách in</span>';
    const badge_both = '<span class="badge" style="background-color: #6f42c1;"><i class="fa-solid fa-layer-group me-1"></i>In & Số</span>';

    const libraryBooksData = [
        // --- Văn học ---
        { title: "Chuyện Tình New York", author: "Hà Kin", img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT2zGaruOrWz_-lEhFaTX0QpQ6wwQHQlrN7rg&s", info: "<strong>Định dạng:</strong> PDF", badges: badge_vanhoc + badge_digital, desc: "Một câu chuyện tình yêu lãng mạn tại New York.", link: "https://hoavouu.com/images/file/HJ039GAx0QgQAHh0/chuyen-tinh-new-york-ha-kin.pdf", type: "digital" },
        { title: "Cân Bằng Thân Tâm", author: "Osho", img: "https://khoahoctamlinh.vn/img/news/2021/07/larger/2782-can-bang-than-tam-osho-loi-noi-dau-1.jpg", info: "<strong>Định dạng:</strong> PDF", badges: badge_vanhoc + badge_digital, desc: "Phương pháp hòa hợp giữa thể chất và tinh thần.", link: "https://hoavouu.com/images/file/j0ZFR2Ax0QgQAL9c/can-bang-than-tam-osho.pdf", type: "digital" },
        { title: "Câu Chuyện Dòng Sông", author: "Hermann Hesse", img: "https://sachhoc.com/image/cache/catalog/Truyen/Tieu-thuyet/Cau-chuyen-dong-song-202x224.jpg", info: "<strong>Định dạng:</strong> PDF", badges: badge_vanhoc + badge_digital, desc: "Hành trình tìm kiếm chân lý của Siddhartha.", link: "https://hoavouu.com/images/file/oaS782Ax0QgQAK0g/cau-chuyen-dong-song-hermann-hesse.pdf", type: "digital" },
        { title: "Chú Tiểu Ngắm Sen", author: "Ngô Khắc Tài", img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTK6y3evJ4UezGd2ooBr_yU3KaVnewMz-H8SQ&s", info: "<strong>Định dạng:</strong> PDF", badges: badge_vanhoc + badge_digital, desc: "Truyện ngắn nhẹ nhàng về đời sống Phật giáo.", link: "https://hoavouu.com/images/file/diZB9GAx0QgQAEou/chu-tieu-ngam-sen.pdf", type: "digital" },
        { title: "Vui Vẻ – Hạnh Phúc Tới Từ Bên Trong", author: "Osho", img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQOpOPXylsFDcS_pqzmfm5LHf1uWUdhaZNqPg&s", info: "<strong>Định dạng:</strong> PDF", badges: badge_vanhoc + badge_digital, desc: "Khám phá ngọn nguồn hạnh phúc nội tâm.", link: "https://hoavouu.com/images/file/WT4eSGAx0QgQAB1L/vui-ve-hanh-phuc-tu-ben-trong-osho.pdf", type: "digital" },
        { title: "To Kill a Mockingbird", author: "Harper Lee", img: "https://easyeducation.vn/wp-content/uploads/2021/08/truyen-to-kill-a-mockingbird.jpg", info: "<strong>Định dạng:</strong> Sách in", badges: badge_vanhoc + badge_book, desc: "Tiểu thuyết kinh điển về bất công và phân biệt chủng tộc.", link: "", type: "book" },
        { title: "1984", author: "George Orwell", img: "https://i.ebayimg.com/images/g/efwAAOSw~VdkLKh5/s-l1600.jpg", info: "<strong>Định dạng:</strong> Sách in", badges: badge_vanhoc + badge_book, desc: "Tiểu thuyết phản địa đàng nổi tiếng thế giới.", link: "", type: "book" },
        { title: "The Great Gatsby", author: "F. Scott Fitzgerald", img: "https://cdn1.fahasa.com/media/catalog/product/t/h/the_great_gatsby_1_2018_10_27_11_49_37.jpg", info: "<strong>Định dạng:</strong> Sách in", badges: badge_vanhoc + badge_book, desc: "Khắc họa giấc mơ Mỹ trong Thời đại Jazz.", link: "", type: "book" },
        { title: "Pride and Prejudice", author: "Jane Austen", img: "https://product.hstatic.net/200000896417/product/91u4oagocfl._ac_uf1000_1000_ql80__943565ce428a49c5af808022efef64eb_master.jpg", info: "<strong>Định dạng:</strong> Sách in", badges: badge_vanhoc + badge_book, desc: "Câu chuyện tình yêu của Elizabeth Bennet và Ngài Darcy.", link: "", type: "book" },
        { title: "One Hundred Years of Solitude", author: "Gabriel García Márquez", img: "https://isach.info/images/story/cover/one_hundred_years_of_solitude__gabriel_garcia_marquez.jpg", info: "<strong>Định dạng:</strong> Sách in", badges: badge_vanhoc + badge_book, desc: "Đỉnh cao của chủ nghĩa hiện thực huyền ảo.", link: "", type: "book" },
        { title: "The Catcher in the Rye", author: "J.D. Salinger", img: "https://thebookland.vn/thumbnail_1200/RYE2.jpg", info: "<strong>Định dạng:</strong> Sách in", badges: badge_vanhoc + badge_book, desc: "Câu chuyện về cậu thiếu niên nổi loạn Holden Caulfield.", link: "", type: "book" },
        { title: "Moby-Dick", author: "Herman Melville", img: "https://minhkhai.com.vn/hinhlon/8935244872163.jpg", info: "<strong>Định dạng:</strong> Sách in", badges: badge_vanhoc + badge_book, desc: "Cuộc săn lùng cá voi trắng đầy ám ảnh.", link: "", type: "book" },
        { title: "Jane Eyre", author: "Charlotte Brontë", img: "https://product.hstatic.net/200000017360/product/z6001649280020_cc52bcac087ec0eb5b3bcad41bb546c0_ffdf197d1f60490095440078366da96a_master.jpg", info: "<strong>Định dạng:</strong> Sách in", badges: badge_vanhoc + badge_book, desc: "Hành trình tìm kiếm độc lập và tình yêu của một phụ nữ nhỏ bé.", link: "", type: "book" },
        { title: "Crime and Punishment", author: "Fyodor Dostoevsky", img: "https://i.ebayimg.com/images/g/d3UAAeSwYAdoj3CZ/s-l1600.png", info: "<strong>Định dạng:</strong> Sách in", badges: badge_vanhoc + badge_book, desc: "Nghiên cứu tâm lý sâu sắc về tội lỗi và sự chuộc lỗi.", link: "", type: "book" },
        { title: "The Lord of the Rings", author: "J.R.R. Tolkien", img: "https://product.hstatic.net/200000896417/product/6b7e6cda2ad2472c949d351630959bf8_bc5859b0286d416aa849a3871e26453d_master.jpg", info: "<strong>Định dạng:</strong> Sách in", badges: badge_vanhoc + badge_book, desc: "Sử thi giả tưởng kinh điển nhất mọi thời đại.", link: "", type: "book" },
        
        // --- Kinh tế ---
        { title: "Principles of Economics", author: "N. Gregory Mankiw", img: "https://www.cengage.com/covers/imageServlet?image_type=LRGFC&catalog=cengage&productISBN13=9780357687154", info: "<strong>Định dạng:</strong> PDF", badges: badge_kinhte + badge_digital, desc: "Giáo trình nhập môn kinh tế học.", link: "https://files.znu.edu.ua/files/Bibliobooks/Inshi66/0048973.pdf", type: "digital" },
        { title: "Principles of Microeconomics", author: "David Shapiro, Steven Greenlaw", img: "https://m.media-amazon.com/images/I/61JtRGNb8xL._AC_UF894,1000_QL80_.jpg", info: "<strong>Định dạng:</strong> PDF", badges: badge_kinhte + badge_digital, desc: "Giáo trình nhập môn kinh tế vi mô.", link: "https://assets.openstax.org/oscms-prodcms/media/documents/Microeconomics2e-OP.pdf", type: "digital" },
        { title: "Principles of Macroeconomics", author: "David Shapiro, Steven Greenlaw", img: "https://m.media-amazon.com/images/I/61iVEQ+BVPL._AC_UF1000,1000_QL80_.jpg", info: "<strong>Định dạng:</strong> PDF", badges: badge_kinhte + badge_digital, desc: "Giáo trình nhập môn kinh tế vĩ mô.", link: "https://d3bxy9euw4e147.cloudfront.net/oscms-prodcms/media/documents/Macroeconomics2e-OP_08uAIKN.pdf", type: "digital" },
        { title: "International Trade: Theory and Policy", author: "Steve Suranovic", img: "https://covers.flatworldknowledge.com/surantrade/cover.png", info: "<strong>Định dạng:</strong> PDF", badges: badge_kinhte + badge_digital, desc: "Lý thuyết và chính sách thương mại quốc tế.", link: "https://resources.saylor.org/wwwresources/archived/site/textbooks/International%20Trade%20-%20Theory%20and%20Policy.pdf", type: "digital" },
        { title: "Money and Banking", author: "Robert E. Wright, Vincenzo Quadrini", img: "https://covers.flatworldknowledge.com/wright/cover.png", info: "<strong>Định dạng:</strong> PDF", badges: badge_kinhte + badge_digital, desc: "Ngân hàng và tiền tệ căn bản.", link: "https://my.uopeople.edu/pluginfile.php/57436/mod_book/chapter/37370/book.wrightmoneybanking.optimized.complete.pdf", type: "digital" },
        { title: "The Wealth of Nations", author: "Adam Smith", img: "https://m.media-amazon.com/images/I/71yqXZeTuxL._AC_UF1000,1000_QL80_.jpg", info: "<strong>Định dạng:</strong> Sách in", badges: badge_kinhte + badge_book, desc: "Nền tảng của kinh tế học cổ điển.", link: "", type: "book" },
        { title: "The General Theory of Employment...", author: "John Maynard Keynes", img: "https://m.media-amazon.com/images/I/81przz2GofL._AC_UF1000,1000_QL80_.jpg", info: "<strong>Định dạng:</strong> Sách in", badges: badge_kinhte + badge_book, desc: "Cơ sở của kinh tế học vĩ mô hiện đại.", link: "", type: "book" },
        { title: "Freakonomics", author: "Steven D. Levitt & Stephen J. Dubner", img: "https://cdn1.fahasa.com/media/catalog/product/4/4/444.jpg", info: "<strong>Định dạng:</strong> Sách in", badges: badge_kinhte + badge_book, desc: "Kinh tế học phá cách về những hiện tượng đời sống.", link: "", type: "book" },
        { title: "Thinking, Fast and Slow", author: "Daniel Kahneman", img: "https://thebookland.vn/images/1756437018912_Thinking,%20Fast%20and%20Slow%20%281%29.jpg", info: "<strong>Định dạng:</strong> Sách in", badges: badge_kinhte + badge_book, desc: "Tâm lý học hành vi đằng sau các quyết định.", link: "", type: "book" },
        { title: "Poor Economics", author: "Abhijit V. Banerjee & Esther Duflo", img: "https://bizweb.dktcdn.net/thumb/1024x1024/100/431/180/products/tbs-2026-01-02t205915-206-1767362523201.png?v=1767362526360", info: "<strong>Định dạng:</strong> Sách in", badges: badge_kinhte + badge_book, desc: "Tư duy lại cách chống đói nghèo toàn cầu.", link: "", type: "book" },
        { title: "Why Nations Fail", author: "Daron Acemoglu & James A. Robinson", img: "https://www.univ.ox.ac.uk/wp-content/uploads/2018/12/Why-Nations-Fail.jpg", info: "<strong>Định dạng:</strong> Sách in", badges: badge_kinhte + badge_book, desc: "Tại sao có quốc gia giàu và quốc gia nghèo.", link: "", type: "book" },
        { title: "Capital in the Twenty-First Century", author: "Thomas Piketty", img: "https://thinhvuongvietnam.com/Content/UploadFiles/EditorFiles/images/2020/Quy2/tban-tk2109042020092601.jpg", info: "<strong>Định dạng:</strong> Sách in", badges: badge_kinhte + badge_book, desc: "Nghiên cứu đồ sộ về sự bất bình đẳng.", link: "", type: "book" },
        { title: "Nudge", author: "Richard H. Thaler & Cass R. Sunstein", img: "https://cdn1.fahasa.com/media/catalog/product/n/u/nudge_the_final_edition_1_2023_09_21_15_22_09.jpg", info: "<strong>Định dạng:</strong> Sách in", badges: badge_kinhte + badge_book, desc: "Cú hích cải thiện quyết định trong cuộc sống.", link: "", type: "book" },
        { title: "Misbehaving: The Making of Behavioral Economics", author: "Richard H. Thaler", img: "https://m.media-amazon.com/images/I/61i0xvfc6fL._AC_UF1000,1000_QL80_.jpg", info: "<strong>Định dạng:</strong> Sách in", badges: badge_kinhte + badge_book, desc: "Lịch sử hình thành kinh tế học hành vi.", link: "", type: "book" },

        // --- Công nghệ ---
        { title: "Eloquent JavaScript", author: "Marijn Haverbeke", img: "https://eloquentjavascript.net/img/cover.jpg", info: "<strong>Định dạng:</strong> PDF", badges: badge_congnghe + badge_digital, desc: "Tài liệu chuyên sâu về ngôn ngữ JavaScript.", link: "https://eloquentjavascript.net/Eloquent_JavaScript.pdf", type: "digital" },
        { title: "Think Python", author: "Allen B. Downey", img: "https://m.media-amazon.com/images/I/91YM5zb5QgL._AC_UF1000,1000_QL80_.jpg", info: "<strong>Định dạng:</strong> PDF", badges: badge_congnghe + badge_digital, desc: "Học lập trình Python từ con số không.", link: "https://greenteapress.com/thinkpython2/thinkpython2.pdf", type: "digital" },
        { title: "Structure and Interpretation of Computer Programs", author: "Harold Abelson", img: "https://lucidmanager.org/images/emacs/sicp-1-1.jpg", info: "<strong>Định dạng:</strong> PDF", badges: badge_congnghe + badge_digital, desc: "Kinh điển về cấu trúc chương trình.", link: "https://web.mit.edu/6.001/6.037/sicp.pdf", type: "digital" },
        { title: "An Introduction to R", author: "R Core Team", img: "https://pelagicpublishing.com/cdn/shop/products/9781784273385.jpg?v=1657860648", info: "<strong>Định dạng:</strong> PDF", badges: badge_congnghe + badge_digital, desc: "Ngôn ngữ R trong khoa học dữ liệu.", link: "https://cran.r-project.org/doc/manuals/r-release/R-intro.pdf", type: "digital" },
        { title: "Programming Languages: Application and Interpretation", author: "Shriram Krishnamurthi", img: "https://upload.wikimedia.org/wikipedia/en/a/ac/PLAI-cover.jpg", info: "<strong>Định dạng:</strong> PDF", badges: badge_congnghe + badge_digital, desc: "Ứng dụng và diễn giải ngôn ngữ lập trình.", link: "https://www.plai.org/3/2/PLAI%20Version%203.2.2%20electronic.pdf", type: "digital" },
        { title: "Tiểu sử Steve Jobs", author: "Walter Isaacson", img: "https://cdn1.fahasa.com/media/flashmagazine/images/page_images/tieu_su_steve_jobs___bia_cung_tai_ban_2023/2025_03_20_11_06_55_1-390x510.jpg", info: "<strong>Định dạng:</strong> Sách in", badges: badge_congnghe + badge_book, desc: "Chân dung chi tiết về thiên tài Apple.", link: "", type: "book" },
        { title: "The Innovators", author: "Walter Isaacson", img: "https://upload.wikimedia.org/wikipedia/en/1/10/Innovators_book_cover.jpg", info: "<strong>Định dạng:</strong> Sách in", badges: badge_congnghe + badge_book, desc: "Những nhà kiến tạo kỷ nguyên số.", link: "", type: "book" },
        { title: "AI Superpowers", author: "Kai-Fu Lee", img: "https://bizweb.dktcdn.net/thumb/1024x1024/100/364/248/products/61ay2k2wpel.jpg?v=1670100866310", info: "<strong>Định dạng:</strong> Sách in", badges: badge_congnghe + badge_book, desc: "Cuộc đua trí tuệ nhân tạo giữa Trung Quốc và Mỹ.", link: "", type: "book" },
        { title: "The Inevitable", author: "Kevin Kelly", img: "https://m.media-amazon.com/images/I/71uehq9SkLL._AC_UF1000,1000_QL80_.jpg", info: "<strong>Định dạng:</strong> Sách in", badges: badge_congnghe + badge_book, desc: "12 xu hướng công nghệ tương lai.", link: "", type: "book" },
        { title: "Life 3.0", author: "Max Tegmark", img: "https://cdn.hstatic.net/products/200001055148/818k2qdczvl_396f8d0dcb044d7dbcea25d88135d443.jpg", info: "<strong>Định dạng:</strong> Sách in", badges: badge_congnghe + badge_book, desc: "Tương lai loài người trong kỷ nguyên AI.", link: "", type: "book" },
        { title: "Weapons of Math Destruction", author: "Cathy O'Neil", img: "https://cdn.penguin.co.uk/dam-assets/books/9780141985428/9780141985428-jacket-large.jpg", info: "<strong>Định dạng:</strong> Sách in", badges: badge_congnghe + badge_book, desc: "Góc tối của các thuật toán Big Data.", link: "", type: "book" },
        { title: "Zero to One", author: "Peter Thiel", img: "https://m.media-amazon.com/images/I/71uAI28kJuL._UF1000,1000_QL80_.jpg", info: "<strong>Định dạng:</strong> Sách in", badges: badge_congnghe + badge_book, desc: "Bí quyết khởi nghiệp sáng tạo.", link: "", type: "book" },
        { title: "Hooked", author: "Nir Eyal", img: "https://i.ebayimg.com/images/g/AfkAAeSwWxpnum20/s-l960.jpg", info: "<strong>Định dạng:</strong> Sách in", badges: badge_congnghe + badge_book, desc: "Xây dựng sản phẩm công nghệ gây nghiện.", link: "", type: "book" },
        { title: "Hackers & Painters", author: "Paul Graham", img: "https://m.media-amazon.com/images/I/81DxKOFsVaL._AC_UF1000,1000_QL80_.jpg", info: "<strong>Định dạng:</strong> Sách in", badges: badge_congnghe + badge_book, desc: "Ý tưởng lớn từ kỷ nguyên máy tính.", link: "", type: "book" },
        { title: "The Age of Surveillance Capitalism", author: "Shoshana Zuboff", img: "https://i.ebayimg.com/images/g/VosAAeSwc5JougXI/s-l1600.png", info: "<strong>Định dạng:</strong> Sách in", badges: badge_congnghe + badge_book, desc: "Kỷ nguyên chủ nghĩa tư bản giám sát.", link: "", type: "book" },

        // --- Kỹ năng sống ---
        { title: "Cánh Cửa Trí Tuệ Của Người Do Thái", author: "Lý Quế Đôn", img: "https://cdn1.fahasa.com/media/catalog/product/8/9/8935074129932-dd.jpg", info: "<strong>Định dạng:</strong> PDF", badges: badge_kynang + badge_digital, desc: "Tinh hoa giáo dục người Do Thái.", link: "https://drive.google.com/file/d/1tIQn2y1OGs-YhJuNqNwwN5zCgc-Bc7Zw/view", type: "digital" },
        { title: "100 Cách Giao Tiếp...", author: "Bích Lãnh", img: "https://cdn1.fahasa.com/media/catalog/product/z/7/z7311980612616_b1ccc59ed5e54898135ce968fc405084.jpg", info: "<strong>Định dạng:</strong> PDF", badges: badge_kynang + badge_digital, desc: "Kỹ năng giao tiếp ứng xử.", link: "https://drive.google.com/file/d/1C53D3VZsF0TJjTOLtqBDN1GwduAjL6Bg/view", type: "digital" },
        { title: "Cẩm Nang Bỏ Túi Cho Tình Yêu", author: "Irena Tiodorovic", img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRVZMxH_FcytxtRkQ4C1fLbAo8WIk-7BB1xbQ&s", info: "<strong>Định dạng:</strong> PDF", badges: badge_kynang + badge_digital, desc: "Mẹo nhỏ cho tình cảm lứa đôi.", link: "https://drive.google.com/file/d/1GzZVNK6eQaW27LB_C5w_0D_h2krMC6mQ/view", type: "digital" },
        { title: "10 Bí Quyết Thành Công Của Những Diễn Giả MC Tài Năng", author: "Carmine Gallo", img: "https://307a0e78.vws.vegacdn.vn/view/v2/image/img.book/0/0/0/24588.jpg?v=1&w=480&h=700", info: "<strong>Định dạng:</strong> PDF", badges: badge_kynang + badge_digital, desc: "Bí quyết giao tiếp thu hút đám đông.", link: "https://drive.google.com/file/d/1zMF5J4AB8_H6hjFTYrWlIj6YcnbYhGuJ/view", type: "digital" },
        { title: "How to Win Friends and Influence People", author: "Dale Carnegie", img: "https://i.ebayimg.com/images/g/7nQAAeSwPbVpCZGi/s-l1600.jpg", info: "<strong>Định dạng:</strong> Sách in", badges: badge_kynang + badge_book, desc: "Đắc nhân tâm - Thu phục lòng người.", link: "", type: "book" },
        { title: "The 7 Habits of Highly Effective People", author: "Stephen R. Covey", img: "https://sachtiengviet.com/cdn/shop/products/f61341e6bf1d194850402fce1f92edc1.jpg?v=1681115811", info: "<strong>Định dạng:</strong> Sách in", badges: badge_kynang + badge_book, desc: "7 thói quen để thành đạt.", link: "", type: "book" },
        { title: "Atomic Habits", author: "James Clear", img: "https://jamesclear.com/wp-content/uploads/2025/06/atomic-habits-dots.png", info: "<strong>Định dạng:</strong> Sách in", badges: badge_kynang + badge_book, desc: "Thói quen nhỏ, thay đổi lớn.", link: "", type: "book" },
        { title: "Man's Search for Meaning", author: "Viktor E. Frankl", img: "https://firstnews.vn/upload/products/original/-1740201259.jpg", info: "<strong>Định dạng:</strong> Sách in", badges: badge_kynang + badge_book, desc: "Đi tìm lẽ sống trong nghịch cảnh.", link: "", type: "book" },
        { title: "Mindset", author: "Carol S. Dweck", img: "https://bizweb.dktcdn.net/thumb/1024x1024/100/197/269/products/tam-ly-hoc-thanh-cong-304x472.jpg?v=1516592128997", info: "<strong>Định dạng:</strong> Sách in", badges: badge_kynang + badge_book, desc: "Tâm lý học thành công.", link: "", type: "book" },
        { title: "The Subtle Art of Not Giving a F*ck", author: "Mark Manson", img: "https://cdn-dddok.nitrocdn.com/RnSKOeuSqppYBftPzrGjqnIhscyJJPPo/assets/images/optimized/wp-content/uploads/2021/08/f26c4fde92b08072b026b688fba6a5a7.the-subtle-art-of-not-giving-a-fuck-684x1024.jpg", info: "<strong>Định dạng:</strong> Sách in", badges: badge_kynang + badge_book, desc: "Nghệ thuật tinh tế của việc đếch quan tâm.", link: "", type: "book" },
        { title: "Essentialism", author: "Greg McKeown", img: "https://cdn1.fahasa.com/media/catalog/product/9/7/9780753558690.jpg", info: "<strong>Định dạng:</strong> Sách in", badges: badge_kynang + badge_book, desc: "Làm ít hơn nhưng tốt hơn.", link: "", type: "book" },
        { title: "Daring Greatly", author: "Brené Brown", img: "https://cdn1.fahasa.com/media/catalog/product/9/7/9780241257401.jpg", info: "<strong>Định dạng:</strong> Sách in", badges: badge_kynang + badge_book, desc: "Sự can đảm từ sự tổn thương.", link: "", type: "book" },
        { title: "Grit", author: "Angela Duckworth", img: "https://m.media-amazon.com/images/S/compressed.photo.goodreads.com/books/1632024090i/27213329.jpg", info: "<strong>Định dạng:</strong> Sách in", badges: badge_kynang + badge_book, desc: "Sức mạnh của đam mê và kiên trì.", link: "", type: "book" },
        { title: "Deep Work", author: "Cal Newport", img: "https://salt.tikicdn.com/cache/750x750/ts/product/4d/1d/dc/aa975b21d9cc0b351959488677184a66.png", info: "<strong>Định dạng:</strong> Sách in", badges: badge_kynang + badge_book, desc: "Làm việc sâu không xao nhãng.", link: "", type: "book" },

        // --- Sách 2 Phiên Bản Mới Thêm ---
        { title: "Hồng Lâu Mộng", author: "Tào Tuyết Cần", img: "https://www.sachhayonline.com/uploads/books/6971ab8b7aa4b_1769057163.jpg", info: "<strong>Định dạng:</strong> In & PDF", badges: badge_vanhoc + badge_both, desc: "Đại quan viên và giấc mộng hồng lâu.", link: "https://www.sachhayonline.com/uploads/books/pdf/hong-lau-mong-1771865599.pdf", type: "both" },
        { title: "Số Đỏ", author: "Vũ Trọng Phụng", img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTPqmrLkoozUD7ftx8rcNQzY4EqWcn0VMYfGQ&s", info: "<strong>Định dạng:</strong> In & PDF", badges: badge_vanhoc + badge_both, desc: "Sự thăng tiến kệch cỡm của Xuân Tóc đỏ.", link: "https://hodactuc.wordpress.com/wp-content/uploads/2009/09/vutrongphungtdsodo.pdf", type: "both" },
        { title: "Chiến tranh tiền tệ", author: "Song Hongbing", img: "https://cdn1.fahasa.com/media/catalog/product/c/h/chien_tranh_tien_te_1_2018_08_03_15_47_36.jpg", info: "<strong>Định dạng:</strong> In & PDF", badges: badge_kinhte + badge_both, desc: "Bí mật quyền lực của các gia tộc tài chính.", link: "https://www.riosmauricio.com/wp-content/uploads/2014/01/Rickards_Currency_Wars.pdf", type: "both" },
        { title: "Cha giàu cha nghèo", author: "Robert T. Kiyosaki & Sharon L. Lechter", img: "https://bizweb.dktcdn.net/100/326/228/products/81be7eekzal-uf1000-1000-ql80.jpg?v=1756984909627", info: "<strong>Định dạng:</strong> In & PDF", badges: badge_kinhte + badge_both, desc: "Tư duy khác biệt về tiền bạc.", link: "https://dn721905.ca.archive.org/0/items/rich-dad-poor-dad_bongotweet/rich-dad-poor-dad.pdf", type: "both" },
        { title: "Nexus", author: "Yuval Noah Harari", img: "https://dtv-ebook.com.vn/images/files_2/2024/102024/nexus-luoc-su-cua-nhung-mang-luoi-thong-tin.jpg", info: "<strong>Định dạng:</strong> In & PDF", badges: badge_congnghe + badge_both, desc: "Lược sử của những mạng lưới thông tin.", link: "https://up.nhuttruong.com/file/nhuttruongcom/tbooks/tbooks/2024/12/781361600-Nexus.pdf", type: "both" },
        { title: "Thế giới phẳng", author: "Thomas L. Friedman", img: "https://sachhoc.com/image/cache/catalog/Khoinghiep/The-gioi-phang-500x554.jpg", info: "<strong>Định dạng:</strong> In & PDF", badges: badge_congnghe + badge_both, desc: "Công nghệ san phẳng thế giới.", link: "https://thcshoaloi.bencat.edu.vn/uploads/thcshoaloi/news/the-gioi-phang.pdf", type: "both" },
        { title: "Dám Bị Ghét", author: "Ichiro Kishimi & Fumitake Koga", img: "https://dtv-ebook.com.vn/images/files_2/2020/dam-bi-ghet-koga-fumitake-&-kishimi-ichiro.jpg", info: "<strong>Định dạng:</strong> In & PDF", badges: badge_kynang + badge_both, desc: "Triết lý sống tự do, không màng đánh giá.", link: "https://khoahoctamlinh.vn/pdf/viewer.php?id=5406", type: "both" },
        { title: "Đời Ngắn Đừng Ngủ Dài", author: "Robin Sharma", img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS1TC1_v6KjegBOxUaRkIbIAu95XUqMGBBkQQ&s", info: "<strong>Định dạng:</strong> In & PDF", badges: badge_kynang + badge_both, desc: "Bài học sống trọn vẹn mỗi ngày.", link: "https://nguyennamthang.com/wp-content/uploads/2022/04/EbookHay.net-Doi-ngan-dung-ngu-dai.pdf", type: "both" }
    ];

    function setupSearchAutocomplete(inputId) {
        const inputElement = document.getElementById(inputId);
        if (!inputElement) return;

        const suggestionBox = document.createElement("div");
        suggestionBox.setAttribute("class", "search-suggestions shadow-lg rounded");
        suggestionBox.style.display = "none";
        
        inputElement.parentElement.style.position = "relative"; 
        inputElement.parentElement.appendChild(suggestionBox);

        inputElement.addEventListener("input", function() {
            const keyword = this.value.toLowerCase().trim();
            suggestionBox.innerHTML = ""; 

            if (keyword === "") { suggestionBox.style.display = "none"; return; }

            const matchedBooks = libraryBooksData.filter(book => book.title.toLowerCase().includes(keyword) || book.author.toLowerCase().includes(keyword));

            if (matchedBooks.length > 0) {
                suggestionBox.style.display = "block";
                matchedBooks.forEach(book => {
                    const item = document.createElement("div");
                    item.className = "suggestion-item d-flex align-items-center p-2 border-bottom";
                    item.style.cursor = "pointer";
                    
                    item.innerHTML = `
                        <div class="pe-3 ps-2 text-muted"><i class="fa-solid fa-magnifying-glass"></i></div>
                        <img src="${book.img}" alt="book" style="width: 40px; height: 55px; object-fit: cover; margin-right: 12px; border-radius: 4px;">
                        <div class="text-start">
                            <div class="fw-bold text-dark" style="font-size: 14px; margin-bottom: 2px;">${book.title}</div>
                            <div class="text-muted" style="font-size: 12px;">${book.author}</div>
                        </div>
                    `;
                    
                    item.addEventListener("click", function() {
                        inputElement.value = book.title;
                        suggestionBox.style.display = "none";

                        // HIỂN THỊ MODAL THÔNG TIN SÁCH
                        if (document.getElementById("modalBookName")) {
                            document.getElementById("modalBookName").innerText = book.title;
                            document.getElementById("modalBookAuthor").innerHTML = "<strong>Tác giả:</strong> " + book.author;
                            document.getElementById("modalBookInfo").innerHTML = book.info || "";
                            document.getElementById("modalBookImg").src = book.img;
                            document.getElementById("modalBookBadges").innerHTML = book.badges || "";
                            document.getElementById("modalBookDesc").innerText = book.desc || "";

                            // Tách nút bấm
                            let linkBtn = document.getElementById("modalBookLink");
                            let footer = linkBtn.parentElement;
                            let link = book.link || "#";

                            footer.querySelectorAll('.dynamic-btn').forEach(btn => btn.remove());
                            linkBtn.style.display = "none";

                            if (book.type === "both") {
                                let borrowBtn = document.createElement("button");
                                borrowBtn.className = "btn btn-primary dynamic-btn me-2";
                                borrowBtn.innerHTML = '<i class="fa-solid fa-pen-to-square me-1"></i> Đăng ký mượn sách';
                                borrowBtn.onclick = function() { window.openBorrowModal(book.title, book.author); };
                                
                                let readBtn = document.createElement("a");
                                readBtn.className = "btn btn-success dynamic-btn";
                                readBtn.innerHTML = '<i class="fa-solid fa-cloud-arrow-down me-1"></i> Đọc / Tải tài liệu';
                                readBtn.setAttribute("target", "_blank");
                                readBtn.href = link;
                                
                                footer.insertBefore(borrowBtn, linkBtn);
                                footer.insertBefore(readBtn, linkBtn);
                            } else if (book.type === "book") {
                                let borrowBtn = document.createElement("button");
                                borrowBtn.className = "btn btn-primary dynamic-btn";
                                borrowBtn.innerHTML = '<i class="fa-solid fa-pen-to-square me-1"></i> Đăng ký mượn sách';
                                borrowBtn.onclick = function() { window.openBorrowModal(book.title, book.author); };
                                footer.insertBefore(borrowBtn, linkBtn);
                            } else {
                                let readBtn = document.createElement("a");
                                readBtn.className = "btn btn-success dynamic-btn";
                                readBtn.innerHTML = '<i class="fa-solid fa-cloud-arrow-down me-1"></i> Đọc / Tải tài liệu';
                                readBtn.setAttribute("target", "_blank");
                                readBtn.href = link;
                                footer.insertBefore(readBtn, linkBtn);
                            }

                            new bootstrap.Modal(document.getElementById('bookDetailModal')).show();
                        }

                        if(inputId === "searchInput") inputElement.dispatchEvent(new Event("input", { bubbles: true }));
                    });
                    
                    suggestionBox.appendChild(item);
                });
            } else {
                suggestionBox.style.display = "block";
                suggestionBox.innerHTML = `<div class="p-3 text-muted text-center small"><i class="fa-solid fa-circle-xmark me-2"></i>Không tìm thấy sách trong thư viện</div>`;
            }
        });

        document.addEventListener("click", function(e) { if (!inputElement.parentElement.contains(e.target)) suggestionBox.style.display = "none"; });
        inputElement.addEventListener("focus", function() { if(this.value.trim() !== "" && suggestionBox.innerHTML !== "") suggestionBox.style.display = "block"; });
    }

    setupSearchAutocomplete("mainSearchInput"); 
    setupSearchAutocomplete("searchInput");     

    const urlSearchString = new URLSearchParams(window.location.search);
    const passedKeyword = urlSearchString.get('keyword');
    if (passedKeyword) {
        const searchPageInput = document.getElementById("searchInput");
        if (searchPageInput) {
            searchPageInput.value = passedKeyword;
            setTimeout(() => { searchPageInput.dispatchEvent(new Event("input", { bubbles: true })); }, 500);
        }
    }
});