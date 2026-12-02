
/* ========================================
   군포철쭉축제
   예약 확인 및 취소 페이지
======================================== */

document.addEventListener('DOMContentLoaded', () => {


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


  // 예약 취소 팝업

  const cancelModal =
    document.getElementById('cancelModal');

  const keepBtn =
    document.getElementById('keepBtn');

  const confirmCancelBtn =
    document.getElementById('confirmCancelBtn');


  // ========================================
  // 03. 현재 예약 상태
  // ========================================

  let currentReservation = null;

  let isCancelling = false;

  let imageFailed = false;


  // ========================================
  // 04. Lucide 아이콘 실행
  // ========================================

  function updateIcons() {

    if (window.lucide) {

      lucide.createIcons();

    }

  }


  // ========================================
  // 05. 저장된 예약 정보 불러오기
  // ========================================

  function getReservations() {

    const savedData =
      localStorage.getItem(STORAGE_KEY);

    if (!savedData) {

      return [];

    }

    const reservations =
      JSON.parse(savedData);

    if (!Array.isArray(reservations)) {

      throw new Error(
        '예약 데이터 형식이 올바르지 않습니다.'
      );

    }

    return reservations;

  }


  // ========================================
  // 06. 확인된 예약 정보 찾기
  // ========================================

  function getVerifiedReservation() {

    const verifiedId =
      sessionStorage.getItem(VERIFIED_KEY);

    if (!verifiedId) {

      return null;

    }

    const reservations =
      getReservations();

    const reservation =
      reservations.find(item => {

        return (

          item &&

          String(item.id) === verifiedId &&

          item.status === 'confirmed'

        );

      });

    return reservation || null;

  }


  // ========================================
  // 07. 오류 메시지 표시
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


    // 공영 / 임시 주차장 구분

    parkingType.textContent =
      reservation.parkingType + '주차장';


    // 예약한 자리 번호

    seatNumber.textContent =

      reservation.seatLabel ||

      String(reservation.seat)
        .padStart(3, '0') + '번';


    // 예약 취소 버튼 활성화

    cancelBtn.disabled = false;

    confirmCancelBtn.disabled = false;


    // 하단 축제 이미지 표시

    festivalSection.hidden = imageFailed;

    if (!imageFailed) {

      festivalSection.classList.add('show');

    }


    updateIcons();

    console.log('예약 확인 페이지 정상 실행');

  }


  // ========================================
  // 09. 예약 정보가 없는 경우
  // ========================================

  function showEmpty() {

    currentReservation = null;


    // 팝업이 열려 있는 경우 닫기

    if (cancelModal.open) {

      cancelModal.close();

    }


    // 예약 정보 및 하단 이미지 숨기기

    loadingMessage.hidden = true;

    reservationContent.hidden = true;

    festivalSection.hidden = true;

    festivalSection.classList.remove('show');


    // 예약 정보 없음 표시

    emptySection.hidden = false;

    emptyTitle.textContent =
      '예약 정보가 없습니다.';

    emptyDescription.textContent =
      '예약자 정보를 다시 확인해 주세요.';


    updateIcons();

  }


  // ========================================
  // 10. 예약 정보 초기화
  // ========================================

  function initializePage() {

    clearError();

    try {

      const reservation =
        getVerifiedReservation();

      if (!reservation) {

        showEmpty();

        return;

      }

      showReservation(reservation);

    } catch (error) {

      console.error(
        '예약 정보 불러오기 오류:',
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


    // 팝업 열기

    if (typeof cancelModal.showModal === 'function') {

      cancelModal.showModal();

    } else {

      // dialog 미지원 브라우저 대체 기능

      const confirmed = window.confirm(
        '예약을 취소하시겠습니까?'
      );

      if (confirmed) {

        cancelReservation();

      }

    }

  });


  // ========================================
  // 12. 예약 유지 버튼
  // ========================================

  keepBtn.addEventListener('click', () => {

    if (!isCancelling && cancelModal.open) {

      cancelModal.close();

    }

  });


  // ========================================
  // 13. 예약 취소 기능
  // ========================================

  function cancelReservation() {

    if (!currentReservation || isCancelling) {

      return;

    }

    clearError();


    // 중복 클릭 방지

    isCancelling = true;

    cancelBtn.disabled = true;

    confirmCancelBtn.disabled = true;


    // 현재 예약 번호 저장

    const reservationId =
      String(currentReservation.id);


    try {


      // ====================================
      // 최신 예약 데이터 불러오기
      // ====================================

      const reservations =
        getReservations();


      // 확인된 예약 번호 다시 검사

      const verifiedId =
        sessionStorage.getItem(VERIFIED_KEY);

      if (verifiedId !== reservationId) {

        isCancelling = false;

        initializePage();

        return;

      }


      // 실제로 존재하는 예약인지 확인

      const targetReservation =
        reservations.find(item => {

          return (

            item &&

            String(item.id) === reservationId &&

            item.status === 'confirmed'

          );

        });


      if (!targetReservation) {

        isCancelling = false;

        initializePage();

        showError(
          '이미 취소되었거나 존재하지 않는 예약입니다.'
        );

        return;

      }


      // ====================================
      // 해당 예약만 삭제
      //
      // 다른 사용자의 예약 정보는 유지
      // ====================================

      const updatedReservations =
        reservations.filter(item => {

          return (

            !item ||

            String(item.id) !== reservationId

          );

        });


      // 변경된 예약 정보 저장

      localStorage.setItem(

        STORAGE_KEY,

        JSON.stringify(updatedReservations)

      );


    } catch (error) {

      console.error(
        '예약 취소 오류:',
        error
      );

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


    // ======================================
    // 예약 정보 삭제 완료
    // ======================================

    currentReservation = null;


    // 관련 임시 정보 정리

    try {

      sessionStorage.removeItem(
        VERIFIED_KEY
      );


      // 최근 예약 번호가 취소한 예약과 같을 경우만 삭제

      const lastReservationId =
        sessionStorage.getItem(LAST_KEY);

      if (lastReservationId === reservationId) {

        sessionStorage.removeItem(
          LAST_KEY
        );

      }

    } catch (error) {

      console.warn(
        '임시 예약 정보 정리 오류:',
        error
      );

    }


    // 팝업 닫기

    if (cancelModal.open) {

      cancelModal.close();

    }


    // 취소 완료 안내

    window.alert(
      '예약이 정상적으로 취소되었습니다.'
    );


    // 메인페이지로 이동

    window.location.replace(
      '../../Index/index.html'
    );

  }


  // ========================================
  // 14. 예약 취소 확정 버튼
  // ========================================

  confirmCancelBtn.addEventListener(
    'click',
    cancelReservation
  );


  // ========================================
  // 15. 이미지 경로 오류 확인
  // ========================================

  function handleImageError() {

    imageFailed = true;

    festivalSection.hidden = true;

    console.error(

      '축제 이미지 경로를 확인해 주세요.',

      festivalImage.src

    );

  }


  festivalImage.addEventListener(

    'error',

    handleImageError

  );


  // 이미지가 이미 로딩에 실패한 경우

  if (

    festivalImage.complete &&

    festivalImage.naturalWidth === 0

  ) {

    handleImageError();

  }


  // ========================================
  // 16. 다른 탭에서 예약 정보 변경 감지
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
  // 17. 브라우저 뒤로가기 시 정보 갱신
  // ========================================

  window.addEventListener('pageshow', event => {

    if (event.persisted) {

      isCancelling = false;

      initializePage();

    }

  });


  // ========================================
  // 18. 최초 페이지 실행
  // ========================================

  updateIcons();

  initializePage();

});
