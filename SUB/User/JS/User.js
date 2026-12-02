
/* ========================================
   군포철쭉축제 - 사용자 정보 입력
======================================== */

document.addEventListener('DOMContentLoaded', () => {


  // ========================================
  // Lucide 아이콘 실행
  // ========================================

  if (window.lucide) {
    lucide.createIcons();
  }


  // ========================================
  // 데이터 저장 이름
  // ========================================

  const STORAGE_KEY = 'gunpoReservationsV1';

  const DRAFT_KEY = 'gunpoReservationDraftV1';

  const VERIFIED_KEY = 'gunpoVerifiedReservationIdV1';


  // ========================================
  // HTML 요소 가져오기
  // ========================================

  const userForm =
    document.getElementById('userForm');

  const userName =
    document.getElementById('userName');

  const userPhone =
    document.getElementById('userPhone');

  const pageTitle =
    document.getElementById('pageTitle');

  const pageDescription =
    document.getElementById('pageDescription');

  const pageNotice =
    document.getElementById('pageNotice');

  const errorMessage =
    document.getElementById('errorMessage');

  const confirmBtn =
    document.getElementById('confirmBtn');


  // ========================================
  // 신규 예약 / 기존 예약 확인 구분
  // ========================================

  const params = new URLSearchParams(
    window.location.search
  );

  const mode = params.get('mode') === 'verify'
    ? 'verify'
    : 'reserve';


  // 예약 확인 모드일 때 화면 변경

  if (mode === 'verify') {

    document.title =
      '군포철쭉축제 - 예약자 정보 확인';

    pageTitle.textContent =
      '예약 정보를 확인해 주세요.';

    pageDescription.textContent =
      '예약할 때 입력한 정보를 다시 입력해 주세요.';

    pageNotice.textContent =
      '정보가 일치하면 예약 내역을 확인할 수 있어요.';

    confirmBtn.textContent =
      '예약 확인하기';

  }


  // ========================================
  // 전화번호 숫자만 추출
  // ========================================

  function normalizePhone(value) {

    return String(value || '').replace(/\D/g, '');

  }


  // ========================================
  // 전화번호 하이픈 자동 입력
  // ========================================

  userPhone.addEventListener('input', () => {

    const number = normalizePhone(
      userPhone.value
    ).slice(0, 11);

    if (number.length <= 3) {

      userPhone.value = number;

    } else if (number.length <= 7) {

      userPhone.value =
        number.slice(0, 3) + '-' +
        number.slice(3);

    } else {

      userPhone.value =
        number.slice(0, 3) + '-' +
        number.slice(3, 7) + '-' +
        number.slice(7);

    }

  });


  // ========================================
  // 오류 메시지 표시
  // ========================================

  function showError(message, input = null) {

    errorMessage.textContent = message;

    errorMessage.hidden = false;

    if (input) {

      input.classList.add('input-error');

      input.setAttribute('aria-invalid', 'true');

      input.focus();

    }

  }


  // ========================================
  // 오류 메시지 초기화
  // ========================================

  function clearError() {

    errorMessage.textContent = '';

    errorMessage.hidden = true;

    [userName, userPhone].forEach(input => {

      input.classList.remove('input-error');

      input.removeAttribute('aria-invalid');

    });

  }


  // 입력값 변경 시 오류 메시지 제거

  userName.addEventListener('input', clearError);

  userPhone.addEventListener('input', clearError);


  // ========================================
  // 기존 예약 정보 불러오기
  // ========================================

  function getReservations() {

    const data = localStorage.getItem(STORAGE_KEY);

    if (!data) return [];

    const reservations = JSON.parse(data);

    return Array.isArray(reservations)
      ? reservations
      : [];

  }


  // ========================================
  // 확인 버튼 클릭
  // ========================================

  userForm.addEventListener('submit', event => {

    event.preventDefault();

    clearError();


    // 입력한 사용자 정보

    const name = userName.value.trim();

    const phone = normalizePhone(userPhone.value);


    // ========================================
    // 이름 입력 검사
    // ========================================

    if (!name) {

      showError(
        '이름을 입력해 주세요.',
        userName
      );

      return;

    }


    // ========================================
    // 전화번호 입력 검사
    // ========================================

    if (!/^010\d{8}$/.test(phone)) {

      showError(
        '올바른 휴대전화 번호를 입력해 주세요.',
        userPhone
      );

      return;

    }


    try {


      // ========================================
      // MODE 01 : 신규 예약
      // ========================================

      if (mode === 'reserve') {

        const user = {

          name: name,

          phone: phone

        };


        // 예약자 정보 임시 저장

        sessionStorage.setItem(
          DRAFT_KEY,
          JSON.stringify(user)
        );


        // 이전 예약 확인 정보 초기화

        sessionStorage.removeItem(VERIFIED_KEY);


        // 주차장 예약페이지로 이동

        window.location.href =
          '../reservation/reservation.html';

        return;

      }


      // ========================================
      // MODE 02 : 기존 예약 확인
      // ========================================

      sessionStorage.removeItem(VERIFIED_KEY);

      const reservations = getReservations();


      // 이름과 전화번호가 일치하는 예약 검색

      const matched = reservations.filter(item => {

        return (
          item &&
          String(item.name || '').trim() === name &&
          normalizePhone(item.phone) === phone &&
          item.status === 'confirmed'
        );

      });


      // 일치하는 예약 정보가 없는 경우

      if (matched.length === 0) {

        showError(
          '일치하는 예약 정보가 없습니다. 이름과 전화번호를 다시 확인해 주세요.'
        );

        return;

      }


      // 여러 예약이 존재하는 경우

      if (matched.length > 1) {

        showError(
          '동일한 정보로 등록된 예약이 여러 건 있습니다.'
        );

        return;

      }


      const reservation = matched[0];


      // 예약 번호 확인

      if (reservation.id == null) {

        showError(
          '예약 정보를 불러올 수 없습니다.'
        );

        return;

      }


      // 확인된 예약 번호 임시 저장

      sessionStorage.setItem(
        VERIFIED_KEY,
        String(reservation.id)
      );


      // 예약 확인 및 취소 페이지로 이동

      window.location.href =
        '../reservation_confirmation/reservation_confirmation.html';


    } catch (error) {

      console.error(
        '사용자 정보 처리 오류:',
        error
      );

      showError(
        '정보를 처리하지 못했습니다. 다시 시도해 주세요.'
      );

    }

  });

});
