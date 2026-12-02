
/* ========================================
   군포철쭉축제
   예약 확인 및 취소 페이지
======================================== */

document.addEventListener('DOMContentLoaded', () => {

  console.log('예약 확인 페이지 JS 실행');


  // ========================================
  // 01. 데이터 저장 이름
  // ========================================

  const STORAGE_KEY = 'gunpoReservationsV1';

  const VERIFIED_KEY = 'gunpoVerifiedReservationIdV1';

  const LAST_KEY = 'gunpoLastReservationIdV1';


  // ========================================
  // 02. HTML 요소 가져오기
  // ========================================

  const loadingMessage =
    document.getElementById('loadingMessage');

  const reservationContent =
    document.getElementById('reservationContent');

  const parkingName =
    document.getElementById('parkingName');

  const parkingType =
    document.getElementById('parkingType');

  const seatNumber =
    document.getElementById('seatNumber');

  const cancelBtn =
    document.getElementById('cancelBtn');

  const festivalSection =
    document.getElementById('festivalSection');

  const festivalImage =
    document.getElementById('festivalImage');

  const emptySection =
    document.getElementById('emptySection');

  const emptyTitle =
    document.getElementById('emptyTitle');

  const emptyDescription =
    document.getElementById('emptyDescription');

  const errorMessage =
    document.getElementById('errorMessage');

  const cancelModal =
    document.getElementById('cancelModal');

  const keepBtn =
    document.getElementById('keepBtn');

  const confirmCancelBtn =
    document.getElementById('confirmCancelBtn');


  // ========================================
  // 03. 현재 상태
  // ========================================

  let currentReservation = null;

  let isCancelling = false;

  let imageFailed = false;


  // ========================================
  // 04. Lucide 아이콘 실행
  // ========================================

  function updateIcons() {

    if (window.lucide) {

      window.lucide.createIcons();

    }

  }


  // ========================================
  // 05. 저장된 예약 정보 가져오기
  // ========================================

  function getReservations() {

    const data =
      localStorage.getItem(STORAGE_KEY);

    if (!data) {

      return [];

    }

    const reservations = JSON.parse(data);

    if (!Array.isArray(reservations)) {

      throw new Error('예약 데이터 형식 오류');

    }

    return reservations;

  }


  // ========================================
  // 06. 확인된 예약 정보 찾기
  //
  // 예약 직후 확인 또는
  // 사용자 정보 재입력 후 확인
  // ========================================

  function getVerifiedReservation() {

    const verifiedId =
      sessionStorage.getItem(VERIFIED_KEY);

    console.log(
      '확인된 예약 번호 존재 여부:',
      Boolean(verifiedId)
    );

    if (!verifiedId) {

      return null;

    }

    const reservations = getReservations();

    return reservations.find(item => {

      return (

        item &&

        String(item.id) === verifiedId &&

        item.status === 'confirmed'

      );

    }) || null;

  }


  // ========================================
  // 07. 오류 메시지
  // ========================================

  function showError(message) {

    errorMessage.textContent = message;

    errorMessage.hidden = false;

  }

  function clearError() {

    errorMessage.textContent = '';

    errorMessage.hidden = true;

  }


  // ========================================
  // 08. 정상 예약 정보 표시
  // ========================================

  function showReservation(reservation) {

    currentReservation = reservation;

    loadingMessage.hidden = true;

    emptySection.hidden = true;

    reservationContent.hidden = false;


    // 예약한 주차장 이름

    parkingName.textContent =

      reservation.parkingName;


    // 공영 / 임시 주차장

    parkingType.textContent =

      reservation.parkingType + '주차장';


    // 예약 자리 번호

    seatNumber.textContent =

      reservation.seatLabel ||

      String(reservation.seat)
        .padStart(3, '0') + '번';


    // 취소 버튼 활성화

    cancelBtn.disabled = false;

    confirmCancelBtn.disabled = false;


    // 축제 이미지 표시

    festivalSection.hidden = imageFailed;

    if (!imageFailed) {

      festivalSection.classList.add('show');

    }

    updateIcons();

    console.log('예약 정보 불러오기 성공');

  }


  // ========================================
  // 09. 예약 정보가 없을 경우
  // ========================================

  function showEmpty() {

    currentReservation = null;

    if (cancelModal.open) {

      cancelModal.close();

    }

    loadingMessage.hidden = true;

    reservationContent.hidden = true;

    festivalSection.hidden = true;

    festivalSection.classList.remove('show');

    emptySection.hidden = false;

    emptyTitle.textContent =

      '예약 정보가 없습니다.';

    emptyDescription.textContent =

      '예약자 정보를 다시 확인해 주세요.';

    updateIcons();

  }


  // ========================================
  // 10. 페이지 실행
  // ========================================

  function initializePage() {

    clearError();

    try {

      const reservation =
        getVerifiedReservation();

      if (!reservation) {

        showEmpty();

        console.warn('확인된 예약 정보 없음');

        return;

      }

      showReservation(reservation);

    } catch (error) {

      console.error(
        '예약 정보 불러오기 실패:',
        error
      );

      showEmpty();

      emptyTitle.textContent =

        '예약 정보를 불러오지 못했습니다.';

      emptyDescription.textContent =

        '사용자 정보를 다시 확인해 주세요.';

    }

  }


  // ========================================
  // 11. 예약 취소 팝업 열기
  // ========================================

  cancelBtn.addEventListener('click', () => {

    if (!currentReservation || isCancelling) {

      return;

    }

    clearError();

    if (typeof cancelModal.showModal === 'function') {

      cancelModal.showModal();

    } else {

      const confirmed = window.confirm(

        '예약을 취소하시겠습니까?'

      );

      if (confirmed) {

        cancelReservation();

      }

    }

  });


  // ========================================
  // 12. 예약 유지
  // ========================================

  keepBtn.addEventListener('click', () => {

    if (!isCancelling && cancelModal.open) {

      cancelModal.close();

    }

  });


  // ========================================
  // 13. 예약 취소
  // ========================================

  function cancelReservation() {

    if (!currentReservation || isCancelling) {

      return;

    }

    clearError();

    isCancelling = true;

    cancelBtn.disabled = true;

    confirmCancelBtn.disabled = true;

    const reservationId =

      String(currentReservation.id);


    try {

      // 확인된 예약 번호 확인

      const verifiedId =

        sessionStorage.getItem(VERIFIED_KEY);

      if (verifiedId !== reservationId) {

        throw new Error('예약 확인 정보 불일치');

      }


      // 최신 예약 정보 불러오기

      const reservations = getReservations();

      const targetReservation =

        reservations.find(item =>

          item &&

          String(item.id) === reservationId &&

          item.status === 'confirmed'

        );


      // 이미 취소된 예약 확인

      if (!targetReservation) {

        isCancelling = false;

        initializePage();

        showError(

          '이미 취소되었거나 존재하지 않는 예약입니다.'

        );

        return;

      }


      // 해당 예약 정보만 삭제

      const updatedReservations =

        reservations.filter(item =>

          !item ||

          String(item.id) !== reservationId

        );


      // 변경된 예약 정보 저장

      localStorage.setItem(

        STORAGE_KEY,

        JSON.stringify(updatedReservations)

      );


    } catch (error) {

      console.error('예약 취소 오류:', error);

      isCancelling = false;

      cancelBtn.disabled = false;

      confirmCancelBtn.disabled = false;

      if (cancelModal.open) {

        cancelModal.close();

      }

      showError(

        '예약을 취소하지 못했습니다. 다시 시도해 주세요.'

      );

      return;

    }


    // 예약 취소 완료

    currentReservation = null;


    // 임시 예약 정보 삭제

    try {

      sessionStorage.removeItem(VERIFIED_KEY);

      const lastId =

        sessionStorage.getItem(LAST_KEY);

      if (lastId === reservationId) {

        sessionStorage.removeItem(LAST_KEY);

      }

    } catch (error) {

      console.warn('임시 정보 정리 오류:', error);

    }


    // 팝업 닫기

    if (cancelModal.open) {

      cancelModal.close();

    }


    // 취소 완료 안내

    console.log('예약 취소 완료');

    window.alert(

      '예약이 정상적으로 취소되었습니다.'

    );


    // 메인페이지로 이동

    window.location.replace(

      '../../Index/index.html'

    );

  }


  // 예약 취소 확정 버튼

  confirmCancelBtn.addEventListener(

    'click',

    cancelReservation

  );


  // ========================================
  // 14. 하단 이미지 오류 확인
  // ========================================

  function handleImageError() {

    imageFailed = true;

    festivalSection.hidden = true;

    console.error(

      '축제 이미지 경로 오류:',

      festivalImage.src

    );

  }

  festivalImage.addEventListener(

    'error',

    handleImageError

  );

  if (

    festivalImage.complete &&

    festivalImage.naturalWidth === 0

  ) {

    handleImageError();

  }


  // ========================================
  // 15. 다른 탭 예약 변경 감지
  // ========================================

  window.addEventListener('storage', event => {

    if (isCancelling) return;

    if (

      event.key === STORAGE_KEY ||

      event.key === null

    ) {

      initializePage();

    }

  });


  // ========================================
  // 16. 뒤로가기 시 데이터 갱신
  // ========================================

  window.addEventListener('pageshow', event => {

    if (event.persisted) {

      isCancelling = false;

      initializePage();

    }

  });


  // ========================================
  // 17. 최초 실행
  // ========================================

  updateIcons();

  initializePage();

});
