document.addEventListener("DOMContentLoaded", () => {
    const body = document.body;

    if (body.classList.contains("page-home")) initHomePage();
    if (body.classList.contains("page-community")) initCommunityPage();
    if (body.classList.contains("page-mission")) initMissionPage();
    if (body.classList.contains("page-shop")) initShopPage();
});

/* =========================================================
   INDEX (홈페이지)
========================================================= */
function initHomePage() {
    const nameInput = document.getElementById("userNameInput");
    const saveBtn = document.querySelector("[data-role='save-name']");
    const welcomeText = document.getElementById("welcomeText");
    const nameForm = document.getElementById("nameForm");

    // 이름 저장
    function applyWelcomeMessage(name) {
        welcomeText.textContent = `${name}님, Clean Level Up!에 오신 것을 환영합니다.`;
        nameForm.style.display = "none";
        welcomeText.style.display = "block";
    }

    function handleSaveName() {
        const name = nameInput.value.trim();
        if (!name) {
            alert("이름을 입력해 주세요!");
            return;
        }
        applyWelcomeMessage(name);
    }

    if (saveBtn) {
        saveBtn.addEventListener("click", handleSaveName);
    }

    if (nameInput) {
        nameInput.addEventListener("keydown", e => {
            if (e.key === "Enter") handleSaveName();
        });
    }

    // 별점
    const ratingStars = document.querySelectorAll(".rating-star");
    const feedbackInput = document.getElementById("feedbackInput");
    const feedbackSubmit = document.querySelector("[data-role='feedback-submit']");
    const thankText = document.getElementById("feedbackThankyou");

    let selectedRating = 0;

    ratingStars.forEach(star => {
        star.addEventListener("click", () => {
            selectedRating = parseInt(star.dataset.value, 10);

            ratingStars.forEach(s => {
                s.classList.toggle("filled", parseInt(s.dataset.value, 10) <= selectedRating);
            });
        });
    });

    if (feedbackSubmit) {
        feedbackSubmit.addEventListener("click", () => {
            const text = feedbackInput.value.trim();

            if (!selectedRating) {
                alert("별점을 선택해 주세요!");
                return;
            }
            if (!text) {
                alert("피드백을 입력해 주세요!");
                return;
            }

            feedbackInput.value = "";
            feedbackInput.style.display = "none";
            ratingStars.forEach(s => (s.style.display = "none"));
            feedbackSubmit.style.display = "none";
            thankText.style.display = "block";
        });
    }
}

/* =========================================================
   COMMUNITY
========================================================= */
function initCommunityPage() {
    // 탭 전환
    const tabButtons = document.querySelectorAll(".tab-btn");
    const sections = document.querySelectorAll(".content-section");

    tabButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            const target = btn.dataset.tab;

            tabButtons.forEach(b => b.classList.remove("active"));
            sections.forEach(s => s.classList.remove("active"));

            btn.classList.add("active");
            document.getElementById(target).classList.add("active");
        });
    });

    // 모달 컨트롤
    const writeModal = document.getElementById("writeModal");
    const openWriteModal = document.querySelector("[data-role='open-write-modal']");
    const closeWriteModal = document.querySelector("[data-role='close-write-modal']");
    const submitPost = document.querySelector("[data-role='submit-post']");

    if (openWriteModal) {
        openWriteModal.addEventListener("click", () => {
            writeModal.style.display = "flex";
        });
    }

    if (closeWriteModal) {
        closeWriteModal.addEventListener("click", () => {
            closeModal();
        });
    }

    if (writeModal) {
        writeModal.addEventListener("click", e => {
            if (e.target === writeModal) closeModal();
        });
    }

    function closeModal() {
        writeModal.style.display = "none";
        document.getElementById("postContent").value = "";
        document.getElementById("postImage").value = "";
    }

    // 새 인증글 등록
    if (submitPost) {
        submitPost.addEventListener("click", () => {
            const content = document.getElementById("postContent").value.trim();
            const imageInput = document.getElementById("postImage");

            if (!content) {
                alert("내용을 입력해 주세요!");
                return;
            }

            if (imageInput.files[0]) {
                const reader = new FileReader();
                reader.onload = e => createFeedCard(content, e.target.result);
                reader.readAsDataURL(imageInput.files[0]);
            } else {
                createFeedCard(content, null);
            }

            closeModal();
        });
    }

    function createFeedCard(content, img) {
        const container = document.getElementById("feedContainer");
        const card = document.createElement("article");
        card.className = "feed-card";

        const imgHTML = img
            ? `<div class="feed-image-wrapper"><img src="${img}" class="feed-image"></div>`
            : `<div class="feed-image-wrapper feed-image-empty">사진 없음</div>`;

        card.innerHTML = `
            <div class="feed-header">
                <div class="user-info">
                    <div class="avatar">🙂</div>
                    <div>
                        <div class="user-name">나 (Guest)</div>
                        <div class="time-text">방금 전</div>
                    </div>
                </div>
                <div class="badge">새 인증</div>
            </div>

            <div class="feed-main">
                ${imgHTML}
                <div class="feed-text">
                    <div class="feed-content">${content.replace(/\n/g, "<br>")}</div>
                    <div class="feed-tags"></div>
                </div>
            </div>

            <div class="feed-actions">
                <button class="action-btn btn-like">
                    <span class="icon">❤</span><span class="count">0</span>
                </button>
                <button class="action-btn btn-comment">
                    <span class="icon">💬</span><span class="count">0</span>
                </button>
            </div>

            <div class="comment-section">
                <div class="comment-list"></div>
                <div class="comment-input-wrapper">
                    <input type="text" class="comment-input" placeholder="댓글 작성...">
                    <button class="comment-submit-btn">게시</button>
                </div>
            </div>
        `;

        container.prepend(card);
        attachFeedEvents(card);
    }

    // 좋아요 / 댓글 / 댓글 등록 이벤트
    const feedRoot = document.getElementById("feedContainer");
    attachFeedEvents(feedRoot);

    function attachFeedEvents(root) {
        const likeButtons = root.querySelectorAll(".btn-like");
        const commentButtons = root.querySelectorAll(".btn-comment");
        const submitButtons = root.querySelectorAll(".comment-submit-btn");

        likeButtons.forEach(btn => {
            btn.addEventListener("click", () => {
                btn.classList.toggle("liked");
                const cnt = btn.querySelector(".count");
                let n = parseInt(cnt.textContent, 10);
                cnt.textContent = btn.classList.contains("liked") ? n + 1 : n - 1;
            });
        });

        commentButtons.forEach(btn => {
            btn.addEventListener("click", () => {
                const card = btn.closest(".feed-card");
                const section = card.querySelector(".comment-section");
                section.style.display = section.style.display === "block" ? "none" : "block";
            });
        });

        submitButtons.forEach(btn => {
            btn.addEventListener("click", () => {
                const wrapper = btn.closest(".comment-input-wrapper");
                const input = wrapper.querySelector(".comment-input");
                const list = wrapper.parentElement.querySelector(".comment-list");

                const text = input.value.trim();
                if (!text) return;

                const item = document.createElement("div");
                item.className = "comment-item";
                item.innerHTML = `<strong>나 (Guest):</strong> ${text}`;

                list.appendChild(item);
                input.value = "";

                const card = btn.closest(".feed-card");
                const count = card.querySelector(".btn-comment .count");
                count.textContent = parseInt(count.textContent, 10) + 1;
            });
        });
    }
}

/* =========================================================
   MISSION
========================================================= */
function initMissionPage() {
    const startBtn = document.querySelector("[data-role='mission-start']");
    const checklist = document.getElementById("checklistSection");
    const backBtn = document.querySelector("[data-role='mission-back']");
    const remaining = document.querySelectorAll(".rem-item");

    if (startBtn) {
        startBtn.addEventListener("click", () => {
            checklist.classList.add("visible");
            checklist.scrollIntoView({ behavior: "smooth" });
        });
    }

    if (backBtn) {
        backBtn.addEventListener("click", () => {
            if (document.referrer) history.back();
            else window.location.href = "index.html";
        });
    }

    const toggles = document.querySelectorAll(".check-toggle");
    toggles.forEach(btn => {
        btn.addEventListener("click", () => {
            const item = btn.closest(".check-item");
            item.classList.toggle("checked");
        });
    });

    remaining.forEach(item => {
        item.addEventListener("click", () => {
            alert("이 미션은 추후 업데이트될 예정입니다.");
        });
    });
}

/* =========================================================
   SHOP
========================================================= */
function initShopPage() {
    let userPoints = 1200; // 표시되는 기본 포인트
    const pointDisplay = document.getElementById("pointDisplay");

    const buyButtons = document.querySelectorAll(".buy-btn");
    const coupangBtns = document.querySelectorAll(".quick-btn");

    // 쿠팡 버튼
    coupangBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            window.open(btn.dataset.url, "_blank", "noopener");
        });
    });

    // 포인트 구매
    buyButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            const name = btn.dataset.productName;
            const price = parseInt(btn.dataset.productPrice, 10);

            if (userPoints >= price) {
                userPoints -= price;
                pointDisplay.textContent = userPoints.toLocaleString();
                alert(`${name} 구매 완료!`);
            } else {
                alert("포인트가 부족합니다!");
            }
        });
    });
}
