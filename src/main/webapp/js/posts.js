let page = 1;
let loading = false;
let hasMore = true; // Cờ báo hiệu còn bài để load không

// 1. Hàm gọi API tải thêm
function loadMore() {
    if (loading || !hasMore) return;
    
    loading = true;
    page++;
    
    const loadingElem = document.getElementById("loading");
    loadingElem.style.display = "block";
    loadingElem.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Đang tự động tải bài...';

   fetch(CONTEXT_PATH + "/api/posts?page=" + page)
        .then(res => res.json())
        .then(data => {
            const container = document.getElementById("post-container");
            
            // Nếu hết dữ liệu
            if (!data || data.length === 0) {
                hasMore = false;
                loadingElem.innerHTML = "Đã hiển thị tất cả bài viết!";
                return;
            }

            // Nếu có bài, ghép thêm vào 2 bài đang có
            data.forEach(post => {
                const statusHtml = post.status === 'published' 
                    ? `<span class="status-badge status-published-badge"><i class="fas fa-globe"></i> Công khai</span>`
                    : `<span class="status-badge status-draft-badge"><i class="fas fa-lock"></i> Bản nháp</span>`;

                const html = `
                    <div class="post">
                        <div class="content">
                            <h4>${post.title}</h4>
                            <div class="meta">
                                <span><i class="far fa-clock"></i> ${post.createdAt}</span>
                                ${statusHtml}
                            </div>
                            <div class="post-body">${post.body}</div>
                            <div class="post-actions">
                                <button>Thích</button>
                                <button>Bình luận</button>
                                <button>Chia sẻ</button>
                            </div>
                        </div>
                    </div>
                `;
                container.insertAdjacentHTML('beforeend', html);
            });

            loading = false;
            // Ghép xong thì ẩn chữ loading đi để tạo khoảng trống chờ cuộn tiếp
            loadingElem.innerHTML = ""; 
            loadingElem.style.height = "10px";
        })
        .catch(err => {
            console.error("Lỗi:", err);
            loading = false;
        });
}

// 2. (Tự động kích hoạt không cần bấm)
document.addEventListener("DOMContentLoaded", function() {
    const loadingElem = document.getElementById("loading");
    
    if (loadingElem) {
        // Cho thẻ loading luôn có mặt ở đáy, tàng hình chờ đợi
        loadingElem.style.display = "block";
        loadingElem.style.height = "10px"; 
        loadingElem.innerHTML = "";

        const observer = new IntersectionObserver((entries) => {
            // Hễ thẻ loading lọt vào khung hình -> Lập tức tự động gọi loadMore()
            if (entries[0].isIntersecting && !loading && hasMore) {
                loadMore();
            }
        }, {
            root: null,
            threshold: 0.1 // Ló mặt ra 10% là kích hoạt ngay
        });

        observer.observe(loadingElem);
    }
});

// 3. Toggle Switch (Giữ nguyên cho form đăng bài)
const toggle = document.getElementById('statusToggle');
const toggleText = document.getElementById('toggleStatusText');
if (toggle && toggleText) {
    toggle.addEventListener('change', function() {
        toggleText.textContent = this.checked ? 'Published' : 'Draft';
        toggleText.style.color = this.checked ? '#22c55e' : '#64748b';
    });
}