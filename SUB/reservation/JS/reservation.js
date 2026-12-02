
/* ========================================
   군포철쭉축제 - 주차장 예약 시스템
======================================== */

document.addEventListener('DOMContentLoaded', () => {


  // ========================================
  // 01. 데이터 저장 이름
  // ========================================

  const STORAGE_KEY = 'gunpoReservationsV1';

  const DRAFT_KEY = 'gunpoReservationDraftV1';

  const LAST_KEY = 'gunpoLastReservationIdV1';

  const VERIFIED_KEY = 'gunpoVerifiedReservationIdV1';


  // ========================================
  // 02. 주차장 데이터
  //
  // total : 전체 주차 자리
  // available : 최초 빈자리
  //
  // x, y : 지도 위 주차장 버튼 위치 (%)
  //
  // 현재 주차 가능 대수는 시연용 데이터
  // ========================================

  const parkingLots = [

    {
      id: 'P01',
      name: '산본로데오 공영주차장',
      type: '공영',
      total: 100,
      available: 78,
      x: 77,
      y: 16
    },

    {
      id: 'P02',
      name: '군포시청 민원인주차장',
      type: '공영',
      total: 100,
      available: 0,
      x: 88,
      y: 26
    },

    {
      id: 'P03',
      name: '경기폴리텍고등학교',
      type: '임시',
      total: 100,
      available: 45,
      x: 30,
      y: 22
    },

    {
      id: 'P04',
      name: '수리고등학교',
      type: '임시',
      total: 100,
      available: 20,
      x: 10,
      y: 55
    },

    {
      id: 'P05',
      name: '능내초등학교',
      type: '임시',
      total: 100,
      available: 36,
      x: 24,
      y: 63
    },

    {
      id: 'P06',
      name: '도장중학교',
      type: '임시',
      total: 100,
      available: 12,
      x: 52,
      y: 55
    },

    {
      id: 'P07',
      name: '흥진초등학교',
      type: '임시',
      total: 100,
      available: 65,
      x: 65,
      y: 68
    },

    {
      id: 'P08',
      name: '흥진중학교',
      type: '임시',
      total: 100,
      available: 8,
      x: 56,
      y: 77
    },

    {
      id: 'P09',
      name: '흥진고등학교',
      type: '임시',
      total: 100,
      available: 50,
      x: 69,
      y: 84
    }

  ];


  // ========================================
  // 03. HTML 요소 가져오기
  // ========================================

  const mapMarkers =
    document.getElementById('mapMarkers');

  const parkingMap =
    document.getElementById('parkingMap');

  const parkingList =
    document.getElementById('parkingList');

  const parkingType =
    document.getElementById('parkingType');

  const parkingName =
    document.getElementById('parkingName');

  const availableCount =
    document.getElementById('availableCount');

  const totalCount =
    document.getElementById('totalCount');

  const congestionStatus =
    document.getElementById('congestionStatus');

  const congestionValue =
    document.getElementById('congestionValue');

  const congestionBar =
    document.getElementById('congestionBar');

  const congestionTrack =
    document.getElementById('congestionTrack');

  const parkingNotice =
    document.getElementById('parkingNotice');

  const seatGrid =
    document.getElementById('seatGrid');

  const fullMessage =
    document.getElementById('fullMessage');

  const summarySection =
    document.getElementById('summarySection');

  const summaryParking =
    document.getElementById('summaryParking');

  const summarySeat =
    document.getElementById('summarySeat');

  const reservationBtn =
    document.getElementById('reservationBtn');

  const reservationBtnText =
    document.getElementById('reservationBtnText');

  const errorMessage =
    document.getElementById('errorMessage');


  // ========================================
  // 04. 현재 선택 상태
  // ========================================

  let selectedParking = parkingLots[0];

  let selectedSeat = null;

  let user = null;

  let reservations = [];

  let isSaving = false;

  let storageError = false;


  // ========================================
  // 05. Lucide 아이콘 적용
  // ========================================

  function updateIcons() {

    if (window.lucide) {

      lucide.createIcons();

    }

  }


  // ========================================
  // 06. 전화번호 정리
  // ========================================

  function normalizePhone(value) {

    return String(value || '')
      .replace(/\D/g, '');

  }


  // ========================================
  // 07. 오류 안내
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
  // 08. 사용자 정보 확인
  // ========================================

  function getUser() {

    const data =
      sessionStorage.getItem(DRAFT_KEY);

    if (!data) return null;

    const savedUser = JSON.parse(data);

    if (!savedUser) return null;

    const name = String(
      savedUser.name || ''
    ).trim();

    const phone = normalizePhone(
      savedUser.phone
    );

    if (
      !name ||
      !/^010\d{8}$/.test(phone)
    ) {

      return null;

    }

    return {
      name: name,
      phone: phone
    };

  }


  // ========================================
  // 09. 기존 예약 정보 불러오기
  // ========================================

  function getReservations() {

    const data =
      localStorage.getItem(STORAGE_KEY);

    if (!data) return [];

    const saved = JSON.parse(data);

    if (!Array.isArray(saved)) {

      throw new Error(
        '예약 데이터 형식이 올바르지 않습니다.'
      );

    }

    return saved;

  }


  // ========================================
  // 10. 사용 중인 주차 자리 계산
  //
  // 기본 가상 점유 자리 +
  // 사용자가 실제로 예약한 자리
  // ========================================

  function getOccupiedSeats(
    parking,
    records = reservations
  ) {

    const occupied = new Set();

    const initialOccupied =
      parking.total - parking.available;


    // 최초 가상 점유 자리

    for (
      let seat = 1;
      seat <= initialOccupied;
      seat++
    ) {

      occupied.add(seat);

    }


    // 저장소에 예약된 자리 반영

    records.forEach(record => {

      if (

        record &&
        record.status === 'confirmed' &&
        record.parkingId === parking.id

      ) {

        const seat = Number(record.seat);

        if (

          Number.isInteger(seat) &&
          seat >= 1 &&
          seat <= parking.total

        ) {

          occupied.add(seat);

        }

      }

    });

    return occupied;

  }


  // ========================================
  // 11. 빈자리 계산
  // ========================================

  function getAvailable(parking) {

    return parking.total -
      getOccupiedSeats(parking).size;

  }


  // ========================================
  // 12. 혼잡도 계산
  // ========================================

  function getCongestion(parking) {

    const occupied =
      getOccupiedSeats(parking).size;

    return Math.round(
      occupied / parking.total * 100
    );

  }


  // ========================================
  // 13. 혼잡도 상태
  // ========================================

  function getStatus(parking) {

    const available =
      getAvailable(parking);

    const congestion =
      getCongestion(parking);

    if (available === 0) {

      return {
        text: '만차',
        className: 'full',
        color: '#C62828'
      };

    }

    if (congestion >= 80) {

      return {
        text: '혼잡',
        className: 'busy',
        color: '#F24B8A'
      };

    }

    if (congestion >= 50) {

      return {
        text: '보통',
        className: 'normal',
        color: '#F6B06A'
      };

    }

    return {
      text: '여유',
      className: 'relaxed',
      color: '#F58FB1'
    };

  }


  // ========================================
  // 14. 지도 위 버튼 생성
  // ========================================

  function renderMap() {

    mapMarkers.replaceChildren();

    parkingLots.forEach((parking, index) => {

      const button =
        document.createElement('button');

      button.type = 'button';

      button.className = 'map-pin';

      button.classList.add(

        parking.type === '공영'
          ? 'public'
          : 'temporary'

      );

      button.style.left =
        parking.x + '%';

      button.style.top =
        parking.y + '%';

      button.textContent =
        index + 1;

      button.dataset.parkingId =
        parking.id;

      button.title =
        parking.name;

      button.setAttribute(
        'aria-label',
        parking.name
      );

      button.setAttribute(
        'aria-pressed',
        'false'
      );


      // 지도에서 주차장 클릭

      button.addEventListener('click', () => {

        selectParking(parking.id);

      });

      mapMarkers.appendChild(button);

    });

  }


  // ========================================
  // 15. 지도 버튼 강조 갱신
  // ========================================

  function updateMapSelection() {

    mapMarkers.querySelectorAll('.map-pin')

      .forEach(button => {

        const active =

          button.dataset.parkingId ===
          selectedParking.id;

        button.classList.toggle(
          'active',
          active
        );

        button.setAttribute(
          'aria-pressed',
          String(active)
        );

      });

  }


  // ========================================
  // 16. 주차장 목록 생성
  // ========================================

  function renderParkingList() {

    const previousScroll =
      parkingList.scrollTop;

    parkingList.replaceChildren();

    parkingLots.forEach((parking, index) => {

      const available =
        getAvailable(parking);

      const button =
        document.createElement('button');

      button.type = 'button';

      button.className = 'parking-item';

      button.dataset.parkingId =
        parking.id;

      const active =

        parking.id === selectedParking.id;

      button.classList.toggle(
        'active',
        active
      );

      button.setAttribute(
        'aria-pressed',
        String(active)
      );

      const typeClass =
        parking.type === '공영'
          ? 'public'
          : 'temporary';

      button.innerHTML = `

        <span class="parking-number ${typeClass}">

          ${index + 1}

        </span>

        <span class="parking-item-info">

          <strong class="parking-item-name">

            ${parking.name}

          </strong>

          <span class="parking-item-type">

            ${parking.type}주차장

          </span>

        </span>

        <span class="parking-item-available
                     ${available === 0 ? 'full' : ''}">

          ${
            available === 0
              ? '만차'
              : '빈자리 ' + available + '개'
          }

        </span>

      `;


      button.addEventListener('click', () => {

        selectParking(parking.id);

      });

      parkingList.appendChild(button);

    });

    parkingList.scrollTop = previousScroll;

  }


  // ========================================
  // 17. 선택한 주차장 정보 표시
  // ========================================

  function renderInformation() {

    const available =
      getAvailable(selectedParking);

    const congestion =
      getCongestion(selectedParking);

    const status =
      getStatus(selectedParking);


    parkingType.textContent =

      selectedParking.type + '주차장';


    parkingName.textContent =

      selectedParking.name;


    availableCount.textContent =

      available;


    totalCount.textContent =

      '/ ' + selectedParking.total;


    congestionValue.textContent =

      congestion + '%';


    congestionStatus.textContent =

      status.text;


    congestionStatus.className =

      'congestion-status ' + status.className;


    congestionBar.style.width =

      congestion + '%';


    congestionBar.style.backgroundColor =

      status.color;


    congestionTrack.setAttribute(

      'aria-valuenow',

      String(congestion)

    );


    congestionValue.classList.toggle(

      'full',

      available === 0

    );


    parkingNotice.classList.toggle(

      'full',

      available === 0

    );


    if (available === 0) {

      parkingNotice.textContent =

        '빈자리가 없어 예약할 수 없습니다.';

    } else {

      parkingNotice.textContent =

        '현재 ' + available +
        '개의 주차 자리를 예약할 수 있습니다.';

    }

  }


  // ========================================
  // 18. 주차 자리 생성
  // ========================================

  function renderSeats(resetScroll = false) {

    const previousScroll =
      seatGrid.scrollTop;

    seatGrid.replaceChildren();

    const occupied =
      getOccupiedSeats(selectedParking);

    const available =
      getAvailable(selectedParking);


    // 만차 상태

    seatGrid.hidden = available === 0;

    fullMessage.hidden = available !== 0;

    if (available === 0) {

      selectedSeat = null;

      return;

    }


    // 기존 선택 자리가 예약 불가가 된 경우

    if (occupied.has(selectedSeat)) {

      selectedSeat = null;

    }


    // 전체 주차 자리 생성

    for (

      let seat = 1;
      seat <= selectedParking.total;
      seat++

    ) {

      const button =
        document.createElement('button');

      button.type = 'button';

      button.className = 'seat-btn';

      button.dataset.seat = String(seat);

      const isOccupied =
        occupied.has(seat);

      const isSelected =
        selectedSeat === seat;


      // 예약 불가 자리

      button.disabled = isOccupied;


      // 선택한 자리 강조

      button.classList.toggle(

        'active',

        isSelected && !isOccupied

      );


      const seatNumber =
        String(seat).padStart(3, '0');

      button.setAttribute(

        'aria-label',

        seatNumber + '번 자리' +

        (isOccupied ? ', 예약 불가' : ', 예약 가능')

      );

      button.setAttribute(

        'aria-pressed',

        String(isSelected && !isOccupied)

      );

      button.innerHTML = `

        <i data-lucide="${
          isOccupied
            ? 'car-front'
            : isSelected
              ? 'check'
              : 'parking-square'
        }"></i>

        <span>${seatNumber}</span>

      `;


      // 주차 자리 클릭

      button.addEventListener('click', () => {

        selectSeat(seat);

      });

      seatGrid.appendChild(button);

    }


    // 주차장 변경 시 첫 번째 빈자리로 이동

    if (resetScroll) {

      const firstAvailable =

        seatGrid.querySelector(
          '.seat-btn:not(:disabled)'
        );

      if (firstAvailable) {

        seatGrid.scrollTop =

          firstAvailable.offsetTop -
          seatGrid.offsetTop - 14;

      }

    } else {

      seatGrid.scrollTop = previousScroll;

    }

  }


  // ========================================
  // 19. 선택한 예약 정보
  // ========================================

  function renderSummary() {

    summarySection.hidden =
      selectedSeat === null;

    if (selectedSeat === null) return;

    summaryParking.textContent =

      selectedParking.name;

    summarySeat.textContent =

      String(selectedSeat).padStart(3, '0') +

      '번';

  }


  // ========================================
  // 20. 예약 버튼 활성화
  // ========================================

  function updateReservationButton() {

    const available =
      getAvailable(selectedParking);

    if (storageError) {

      reservationBtn.disabled = true;

      reservationBtnText.textContent =
        '예약 정보 확인 불가';

      return;

    }


    // 만차일 경우 예약 불가능

    if (available === 0) {

      reservationBtn.disabled = true;

      reservationBtnText.textContent =
        '예약 불가 (만차)';

      return;

    }


    // 저장 중에는 중복 클릭 방지

    if (isSaving) {

      reservationBtn.disabled = true;

      reservationBtnText.textContent =
        '예약 진행 중';

      return;

    }


    // 자리를 선택해야 예약 가능

    reservationBtn.disabled =

      !user || selectedSeat === null;

    reservationBtnText.textContent =
      '예약하기';

  }


  // ========================================
  // 21. 전체 화면 갱신
  // ========================================

  function renderAll(resetScroll = false) {

    updateMapSelection();

    renderParkingList();

    renderInformation();

    renderSeats(resetScroll);

    renderSummary();

    updateReservationButton();

    updateIcons();

  }


  // ========================================
  // 22. 주차장 선택
  // ========================================

  function selectParking(parkingId) {

    if (isSaving) return;

    const parking = parkingLots.find(

      item => item.id === parkingId

    );

    if (!parking) return;


    selectedParking = parking;

    selectedSeat = null;

    if (!storageError) clearError();

    renderAll(true);


    // 지도와 목록의 선택 상태 동기화

    const activeItem =

      parkingList.querySelector(
        '.parking-item.active'
      );

    if (activeItem) {

      parkingList.scrollTop =

        Math.max(

          0,

          activeItem.offsetTop -
          parkingList.offsetTop - 8

        );

    }

  }


  // ========================================
  // 23. 주차 자리 선택
  // ========================================

  function selectSeat(seat) {

    if (isSaving || storageError) return;

    const occupied =
      getOccupiedSeats(selectedParking);

    if (occupied.has(seat)) {

      return;

    }


    // 같은 자리를 다시 누르면 선택 해제

    selectedSeat =

      selectedSeat === seat
        ? null
        : seat;


    clearError();

    renderSeats();

    renderSummary();

    updateReservationButton();

    updateIcons();

  }


  // ========================================
  // 24. 예약 번호 생성
  // ========================================

  function createReservationId() {

    if (window.crypto?.randomUUID) {

      return crypto.randomUUID();

    }

    return 'GP-' +

      Date.now() + '-' +

      Math.random().toString(36).slice(2);

  }


  // ========================================
  // 25. 예약하기
  // ========================================

  reservationBtn.addEventListener(
    'click',
    () => {

      if (isSaving || storageError) return;

      clearError();


      // 사용자 정보 확인

      if (!user) {

        window.location.href =

          '../User/user.html?mode=reserve';

        return;

      }


      // 주차 자리 선택 확인

      if (selectedSeat === null) {

        showError(

          '주차 자리를 선택해 주세요.'

        );

        return;

      }


      try {


        // 최신 예약 정보 확인

        reservations = getReservations();


        // 동일 사용자 중복 예약 방지

        const duplicate =
          reservations.some(record => {

            return (

              record &&

              record.status === 'confirmed' &&

              String(record.name || '')
                .trim() === user.name &&

              normalizePhone(record.phone)
                === user.phone

            );

          });


        if (duplicate) {

          const move = confirm(

            '이미 예약한 주차 자리가 있습니다.\n' +

            '기존 예약을 확인하시겠습니까?'

          );

          if (move) {

            window.location.href =

              '../User/user.html?mode=verify';

          }

          return;

        }


        // 최신 빈자리 확인

        if (

          getOccupiedSeats(selectedParking)

            .has(selectedSeat)

        ) {

          selectedSeat = null;

          renderAll();

          showError(

            '이미 예약된 자리입니다. 다른 자리를 선택해 주세요.'

          );

          return;

        }


        // 최종 예약 확인

        const seatLabel =

          String(selectedSeat).padStart(3, '0') +

          '번';


        const confirmed = confirm(

          selectedParking.name + '\n' +

          '주차 자리: ' + seatLabel + '\n\n' +

          '해당 주차 자리를 예약하시겠습니까?'

        );

        if (!confirmed) return;


        // 중복 클릭 방지

        isSaving = true;

        updateReservationButton();


        // 확인 이후 최신 데이터 다시 검사

        reservations = getReservations();

        const latestDuplicate =

          reservations.some(record =>

            record &&

            record.status === 'confirmed' &&

            String(record.name || '')
              .trim() === user.name &&

            normalizePhone(record.phone)
              === user.phone

          );


        if (latestDuplicate) {

          isSaving = false;

          renderAll();

          showError(

            '이미 등록된 예약이 있습니다.'

          );

          return;

        }


        if (

          getOccupiedSeats(selectedParking)

            .has(selectedSeat)

        ) {

          selectedSeat = null;

          isSaving = false;

          renderAll();

          showError(

            '해당 자리가 예약되었습니다. 다른 자리를 선택해 주세요.'

          );

          return;

        }


        // ====================================
        // 새로운 예약 데이터
        // ====================================

        const reservation = {

          id: createReservationId(),

          name: user.name,

          phone: user.phone,

          parkingId: selectedParking.id,

          parkingName: selectedParking.name,

          parkingType: selectedParking.type,

          seat: selectedSeat,

          seatLabel: seatLabel,

          status: 'confirmed',

          createdAt: new Date().toISOString()

        };


        // 기존 예약과 함께 저장

        const nextReservations = [

          ...reservations,

          reservation

        ];


        // 최근 예약 번호 임시 저장

        sessionStorage.setItem(

          LAST_KEY,

          reservation.id

        );


        // 실제 예약 정보 저장

        try {

          localStorage.setItem(

            STORAGE_KEY,

            JSON.stringify(nextReservations)

          );

        } catch (error) {

          sessionStorage.removeItem(LAST_KEY);

          throw error;

        }


        // 저장 완료

        reservations = nextReservations;


        // 불필요한 임시 정보 삭제

        try {

          sessionStorage.removeItem(DRAFT_KEY);

          sessionStorage.removeItem(VERIFIED_KEY);

        } catch (error) {

          console.warn('임시 정보 정리 실패');

        }


        // 예약 완료 페이지 이동

        window.location.href =

          '../reservation_Fi/reservation_fi.html';


      } catch (error) {

        console.error('예약 처리 오류:', error);

        isSaving = false;

        try {

          reservations = getReservations();

        } catch {

          storageError = true;

        }

        renderAll();

        showError(

          '예약 정보를 처리하지 못했습니다. 다시 시도해 주세요.'

        );

      }

    }

  );


  // ========================================
  // 26. 예약 정보 변경 감지
  // ========================================

  function refreshReservations() {

    if (isSaving) return;

    try {

      reservations = getReservations();

      storageError = false;

      clearError();

      renderAll();

    } catch (error) {

      storageError = true;

      updateReservationButton();

      showError(

        '저장된 예약 정보를 불러오지 못했습니다.'

      );

    }

  }


  // 다른 브라우저 탭에서 변경된 예약 반영

  window.addEventListener('storage', event => {

    if (

      event.key === STORAGE_KEY ||

      event.key === null

    ) {

      refreshReservations();

    }

  });


  // 브라우저 뒤로가기 시 최신 예약 정보 갱신

  window.addEventListener('pageshow', event => {

    if (!event.persisted) return;

    isSaving = false;

    try {

      user = getUser();

      if (!user) {

        window.location.replace(

          '../User/user.html?mode=reserve'

        );

        return;

      }

      refreshReservations();

    } catch {

      storageError = true;

      updateReservationButton();

      showError(

        '사용자 정보를 다시 입력해 주세요.'

      );

    }

  });


  // ========================================
  // 27. 이미지 오류 확인
  // ========================================

  function handleMapError() {

    mapMarkers.hidden = true;

    console.error(

      '주차장 지도 이미지 경로를 확인해 주세요.',

      parkingMap.src

    );

  }

  parkingMap.addEventListener(

    'error',

    handleMapError

  );

  if (

    parkingMap.complete &&

    parkingMap.naturalWidth === 0

  ) {

    handleMapError();

  }


  // ========================================
  // 28. 최초 화면 실행
  // ========================================

  try {

    user = getUser();


    // 사용자 정보 입력 없이 직접 접근한 경우

    if (!user) {

      window.location.replace(

        '../User/user.html?mode=reserve'

      );

      return;

    }


    reservations = getReservations();

    renderMap();

    renderAll(true);


  } catch (error) {

    storageError = true;

    console.error('초기화 오류:', error);

    updateReservationButton();

    updateIcons();

    showError(

      '예약 정보를 불러오지 못했습니다. 사용자 정보부터 다시 확인해 주세요.'

    );

  }

});
