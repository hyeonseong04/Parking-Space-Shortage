
/* ========================================
   군포철쭉축제 - 주차장 안내 페이지
======================================== */

document.addEventListener('DOMContentLoaded', () => {

  // Lucide 아이콘 실행

  if (window.lucide) {

    lucide.createIcons();

  }


  // 페이지 실행 확인

  console.log('주차장 안내 페이지 실행 완료');


  // 주차장 안내 이미지 확인

  const guideImage =
    document.querySelector('.guide-image');

  function handleImageError() {

    console.error(
      '주차장 안내 이미지 경로를 확인해 주세요.',
      guideImage.src
    );

  }

  guideImage.addEventListener(
    'error',
    handleImageError
  );

  if (
    guideImage.complete &&
    guideImage.naturalWidth === 0
  ) {

    handleImageError();

  }

});
