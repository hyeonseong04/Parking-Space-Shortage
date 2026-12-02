
/* ========================================
   군포철쭉축제 - 예약 완료 페이지
======================================== */

document.addEventListener('DOMContentLoaded', () => {

  // ========================================
  // 01. 데이터 저장 이름
  // ========================================

  const STORAGE_KEY = 'gunpoReservationsV1';

  const LAST_KEY = 'gunpoLastReservationIdV1';

  const VERIFIED_KEY = 'gunpoVerifiedReservationIdV1';


  // ========================================
  // 02. HTML 요소 가져오기
  // ========================================

  const completeImageFrame =
    document.getElementById('completeImageFrame');

  const completeImage =
    document.getElementById('completeImage');

  const imageFallback =
    document.getElementById('imageFallback');

  const completeTitle =
    document.getElementById('completeTitle');

  const completeDescription =
    document.getElementById('completeDescription');

  const reservationCheckBtn =
    document.getElementById('reservationCheckBtn');

  const buttonText =
    document.getElementById('buttonText');


  // 현재 예약 완료 상태

  let hasCompletedReservation = false;


  // ========================================
  // 03. Lucide 아이콘 실행
  // ========================================

  function updateIcons() {

    if (window.lucide) {

      lucide.createIcons();

    }

  }


  // ========================================
  // 04. 저장된 예약 정보 불러오기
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
  // 05. 최근 완료한 예약 확인
  // ========================================

  function getLastReservation() {

    const lastReservationId =
      sessionStorage.getItem(LAST_KEY);

    if (!lastReservationId) {

      return null;

    }

    const reservations =
      getReservations();

    const reservation =
      reservations.find(item => {

        return (

          item &&

          String(item.id) === lastReservationId &&

          item.status === 'confirmed'

        );

      });

    return reservation || null;

  }


  // ========================================
  // 06. 이미지 오류 처리
  // ========================================

  function handleImageError() {

    if (!hasCompletedReservation) return;

    completeImageFrame.hidden = true;

    imageFallback.hidden = false;

    updateIcons();

    console.error(

      '예약 완료 이미지 경로를 확인해 주세요.',

      completeImage.src

    );

  }


  completeImage.addEventListener(

    'error',

    handleImageError

  );


  // ========================================
  // 07. 예약 완료 화면 표시
  // ========================================

  function showComplete() {

    hasCompletedReservation = true;


    // 예약 완료 이미지 표시

    completeImageFrame.hidden = false;

    imageFallback.hidden = true;


    // 이미지 등장 애니메이션

    completeImageFrame.classList.add('show');


    // 안내 문구

    completeTitle.textContent =

      '즐거운 철쭉축제 되세요!';


    completeDescription.textContent =

      '예약 확인 버튼을 통해 예약 내역을 확인하세요.';


    // JS가 작동하지 않는 경우의 기본 이동 경로

    reservationCheckBtn.href =

      '../User/user.html?mode=verify';


    buttonText.textContent =

      '예약 확인';


    // 이미지 로딩 오류 검사

    if (

      completeImage.complete &&

      completeImage.naturalWidth === 0

    ) {

      handleImageError();

    }


    updateIcons();

    console.log('예약 완료 페이지 정상 실행');

  }


  // ========================================
  // 08. 예약 직후 바로 예약 확인하기
  //
  // 사용자 정보 재입력 생략
  // ========================================

  reservationCheckBtn.addEventListener(

    'click',

    event => {


      // 완료된 예약이 없으면 기본 링크 이용

      if (!hasCompletedReservation) {

        return;

      }


      // 기존 페이지 이동 중지

      event.preventDefault();


      try {


        // 방금 완료한 예약 정보 다시 확인

        const reservation =
          getLastReservation();


        // 예약이 없거나 이미 취소된 경우

        if (!reservation) {

          sessionStorage.removeItem(
            VERIFIED_KEY
          );

          showEmpty();

          return;

        }


        // 방금 완료한 예약 번호를
        // 확인된 예약 번호로 임시 저장

        sessionStorage.setItem(

          VERIFIED_KEY,

          String(reservation.id)

        );


        // 사용자 정보 입력 페이지를 거치지 않고
        // 예약 확인 및 취소 페이지로 바로 이동

        window.location.href =

          '../reservation_confirmation/reservation_confirmation.html';


      } catch (error) {

        console.error(

          '예약 확인 처리 오류:',

          error

        );


        // 오류 발생 시 사용자 정보 재확인

        window.location.href =

          '../User/user.html?mode=verify';

      }

    }

  );


  // ========================================
  // 09. 완료된 예약 정보가 없는 경우
  // ========================================

  function showEmpty() {

    hasCompletedReservation = false;


    // 예약 완료 이미지 숨기기

    completeImageFrame.hidden = true;

    completeImageFrame.classList.remove('show');

    imageFallback.hidden = true;


    // 안내 문구 변경

    completeTitle.textContent =

      '완료된 예약 정보가 없습니다.';


    completeDescription.textContent =

      '메인페이지에서 예약 정보를 확인해 주세요.';


    // 메인페이지 이동 버튼

    reservationCheckBtn.href =

      '../../Index/index.html';


    buttonText.textContent =

      '홈으로 이동';


    updateIcons();

  }


  // ========================================
  // 10. 저장소 오류 처리
  // ========================================

  function showStorageError() {

    showEmpty();

    completeTitle.textContent =

      '예약 정보를 불러오지 못했습니다.';


    completeDescription.textContent =

      '메인페이지에서 다시 시도해 주세요.';

  }


  // ========================================
  // 11. 예약 정보 검사 및 화면 실행
  // ========================================

  function initializePage() {

    try {

      const reservation =
        getLastReservation();

      if (!reservation) {

        showEmpty();

        return;

      }

      showComplete();

    } catch (error) {

      console.error(

        '예약 정보 확인 오류:',

        error

      );

      showStorageError();

    }

  }


  // ========================================
  // 12. 다른 탭에서 예약 정보 변경 감지
  // ========================================

  window.addEventListener('storage', event => {

    if (

      event.key === STORAGE_KEY ||

      event.key === null

    ) {

      initializePage();

    }

  });


  // ========================================
  // 13. 브라우저 뒤로가기 시 정보 갱신
  // ========================================

  window.addEventListener('pageshow', event => {

    if (event.persisted) {

      initializePage();

    }

  });


  // ========================================
  // 14. 최초 화면 실행
  // ========================================

  initializePage();

});
