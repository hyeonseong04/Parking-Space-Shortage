
/* ========================================
   군포철쭉축제 - 메인페이지
======================================== */

document.addEventListener('DOMContentLoaded', () => {

  // 공통 예약 데이터 저장 이름

  const STORAGE_KEY = 'gunpoReservationsV1';


  // 예약 확인 버튼

  const reservationCheck =
    document.getElementById('reservationCheck');


  // ========================================
  // 저장된 예약 정보 가져오기
  // ========================================

  function getReservations() {

    try {

      const data =
        localStorage.getItem(STORAGE_KEY);

      const reservations =
        data ? JSON.parse(data) : [];

      return Array.isArray(reservations)
        ? reservations
        : [];

    } catch (error) {

      console.error(
        '예약 정보 불러오기 실패:',
        error
      );

      return [];

    }

  }


  // ========================================
  // 예약 상태에 따른 헤더 변경
  // ========================================

  function updateHeader() {

    const reservations = getReservations();

    const hasReservation = reservations.some(
      item => item && item.status === 'confirmed'
    );

    reservationCheck.hidden = !hasReservation;

  }


  // 페이지 최초 실행

  updateHeader();


  // 다른 페이지에서 돌아왔을 때 갱신

  window.addEventListener(
    'pageshow',
    updateHeader
  );


  // 다른 탭에서 예약 정보 변경 시 갱신

  window.addEventListener(
    'storage',
    updateHeader
  );

});
