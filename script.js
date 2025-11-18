
// HTML 요소 가져오기
const titleElement = document.getElementById('title');
const daysEl = document.getElementById('days');
const hoursEl = document.getElementById('hours');
const minutesEl = document.getElementById('minutes');
const secondsEl = document.getElementById('seconds');
const countdownEl = document.getElementById('countdown');
const messageEl = document.getElementById('message');
const settingsBtn = document.getElementById('settings-btn');
const settingsModal = document.getElementById('settings-modal');
const settingsForm = document.getElementById('settings-form');
const eventTitleInput = document.getElementById('event-title');
const yearSelect = document.getElementById('event-year');
const monthSelect = document.getElementById('event-month');
const daySelect = document.getElementById('event-day');
const hourSelect = document.getElementById('event-hour');
const minuteSelect = document.getElementById('event-minute');

// 전역 변수
let targetDate;
let countdownTitle;
let completionMessage;
let countdownInterval;

/**
 * 숫자가 10보다 작으면 앞에 0을 붙여 두 자리 문자열로 반환합니다.
 * @param {number} time - 포맷할 숫자
 * @returns {string} 포맷된 두 자리 문자열
 */
function formatTime(time) {
    return time < 10 ? `0${time}` : time;
}

/**
 * 남은 시간을 계산하고 화면을 업데이트하는 함수
 */
function updateCountdown() {    
    if (!targetDate) return;

    const now = new Date();
    const diff = targetDate - now;

    // 카운트다운이 종료되었는지 확인
    if (diff <= 0) {
        if (countdownInterval) {
            clearInterval(countdownInterval); // 타이머 중지
        }
        messageEl.textContent = completionMessage || "The day has arrived!";
        countdownEl.style.display = 'none'; // 카운트다운 숨기기
        titleElement.style.display = 'none'; // 제목 숨기기
        messageEl.style.display = 'block'; // 완료 메시지 보이기
        return;
    }

    // 밀리초를 일, 시간, 분, 초로 변환
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    // 계산된 시간을 화면에 표시
    daysEl.textContent = formatTime(days);
    hoursEl.textContent = formatTime(hours);
    minutesEl.textContent = formatTime(minutes);
    secondsEl.textContent = formatTime(seconds);
}

/**
 * 새로운 카운트다운을 시작하는 함수
 */
function startCountdown() {
    // 기존 인터벌이 있다면 제거
    if (countdownInterval) {
        clearInterval(countdownInterval);
    }

    // UI 초기화
    titleElement.textContent = countdownTitle;
    countdownEl.style.display = 'flex';
    titleElement.style.display = 'block';
    messageEl.style.display = 'none';

    updateCountdown(); // 즉시 한 번 실행
    countdownInterval = setInterval(updateCountdown, 1000); // 1초마다 업데이트
}

/**
 * 사용자 설정을 localStorage에 저장
 */
function saveSettings() {
    const settings = {
        title: countdownTitle,
        date: targetDate.toISOString(),
        completion: completionMessage
    };
    localStorage.setItem('countdownSettings', JSON.stringify(settings));
}

/**
 * localStorage에서 설정을 불러옴
 */
function loadSettings() {
    const savedSettings = localStorage.getItem('countdownSettings');
    if (savedSettings) {
        const settings = JSON.parse(savedSettings);
        targetDate = new Date(settings.date);
        countdownTitle = settings.title;
        completionMessage = settings.completion;
        startCountdown();
    } else {
        // 저장된 설정이 없으면 모달을 보여줌
        settingsModal.classList.add('show');
    }
}

/**
 * 날짜 선택 박스를 채우는 함수
 */
function populateDateSelectors() {
    const now = new Date();
    const currentYear = now.getFullYear();

    // 년도 채우기 (현재 ~ 10년 후)
    for (let i = currentYear; i <= currentYear + 10; i++) {
        const option = document.createElement('option');
        option.value = i;
        option.textContent = i;
        yearSelect.appendChild(option);
    }

    // 월 채우기
    for (let i = 1; i <= 12; i++) {
        const option = document.createElement('option');
        option.value = i;
        option.textContent = i;
        monthSelect.appendChild(option);
    }

    // 기본값 설정: 2026년 1월
    yearSelect.value = 2026;
    monthSelect.value = 1;

    // 일 채우기 (초기)
    populateDays();

    // 년 또는 월이 변경되면 일자 다시 계산
    yearSelect.addEventListener('change', populateDays);
    monthSelect.addEventListener('change', populateDays);
}

/**
 * 선택된 년/월에 따라 일자 선택 박스를 채우는 함수 (윤년 계산 포함)
 */
function populateDays() {
    const year = yearSelect.value;
    const month = monthSelect.value;
    const daysInMonth = new Date(year, month, 0).getDate();
    daySelect.innerHTML = ''; // 기존 옵션 삭제

    for (let i = 1; i <= daysInMonth; i++) {
        const option = document.createElement('option');
        option.value = i;
        option.textContent = i;
        daySelect.appendChild(option);
    }

    // 기본값 설정: 1일 (월/년이 변경되지 않았을 때만)
    if (yearSelect.value === '2026' && monthSelect.value === '1' && !daySelect.value) {
        daySelect.value = 1;
    }
}

/**
 * 시간/분 선택 박스를 채우는 함수
 */
function populateTimeSelectors() {
    // 시간 채우기 (0-23)
    for (let i = 0; i <= 23; i++) {
        const option = document.createElement('option');
        const value = i.toString().padStart(2, '0');
        option.value = value;
        option.textContent = value;
        hourSelect.appendChild(option);
    }

    // 분 채우기 (0-59)
    for (let i = 0; i <= 59; i++) {
        const option = document.createElement('option');
        const value = i.toString().padStart(2, '0');
        option.value = value;
        option.textContent = value;
        minuteSelect.appendChild(option);
    }
    // 기본값은 00:00으로 설정됨
}

// --- 이벤트 리스너 ---

// 설정 버튼 클릭 시 모달 열기
settingsBtn.addEventListener('click', () => {
    // 현재 설정된 카운트다운 정보가 있으면 폼에 채워넣기
    if (targetDate) {
        eventTitleInput.value = countdownTitle;

        const year = targetDate.getFullYear();
        const month = targetDate.getMonth() + 1;
        const day = targetDate.getDate();
        const hour = targetDate.getHours().toString().padStart(2, '0');
        const minute = targetDate.getMinutes().toString().padStart(2, '0');

        yearSelect.value = year;
        monthSelect.value = month;
        populateDays(); // 월/년에 맞는 일자 목록을 다시 생성
        daySelect.value = day;
        hourSelect.value = hour;
        minuteSelect.value = minute;
    }
    settingsModal.classList.add('show');
});

// 모달 오버레이 클릭 시 닫기 (콘텐츠 영역 제외)
settingsModal.addEventListener('click', (e) => {
    if (e.target === settingsModal) {
        settingsModal.classList.remove('show');
    }
});

// 폼 제출 시 카운트다운 설정
settingsForm.addEventListener('submit', (e) => {
    e.preventDefault(); // 폼 기본 동작 방지

    const title = eventTitleInput.value;
    const year = yearSelect.value;
    const month = monthSelect.value.padStart(2, '0');
    const day = daySelect.value.padStart(2, '0');
    const hour = hourSelect.value;
    const minute = minuteSelect.value;

    countdownTitle = title;
    targetDate = new Date(`${year}-${month}-${day}T${hour}:${minute}:00`);
    completionMessage = `🎉 ${title} 🎉`;

    saveSettings();
    startCountdown();
    settingsModal.classList.remove('show');
});

// 페이지 로드 시 초기화 함수들 실행
function initializeApp() {
    populateDateSelectors();
    populateTimeSelectors();
    loadSettings();
}

initializeApp();
