/* Drupal-coder интерактив лендинга
   поведение шапки при прокрутке
   мобильное меню и подменю с анимацией anime.js
   выпадающие меню на десктопе с CSS-переходами
   аккордеон FAQ
   слайдер отзывов
   валидация и отправка формы заявки через fetch */

(function () {
  "use strict";

  var FORM_ENDPOINT = "data/form-response.json";

  var qs = function (selector, scope) {
    return (scope || document).querySelector(selector);
  };

  var qsa = function (selector, scope) {
    return Array.prototype.slice.call((scope || document).querySelectorAll(selector));
  };

  /* Шапка фон при прокрутке и скрытие при прокрутке вниз */

  var header = qs("#header");
  var lastScrollY = window.pageYOffset;
  var scrollTicking = false;

  function updateHeader() {
    var y = window.pageYOffset;

    header.classList.toggle("is-scrolled", y > 40);

    if (!document.body.classList.contains("menu-open")) {
      if (y > lastScrollY && y > 320) {
        header.classList.add("is-hidden");
      } else if (y < lastScrollY) {
        header.classList.remove("is-hidden");
      }
    }

    lastScrollY = y;
    scrollTicking = false;
  }

  window.addEventListener(
    "scroll",
    function () {
      if (!scrollTicking) {
        window.requestAnimationFrame(updateHeader);
        scrollTicking = true;
      }
    },
    { passive: true }
  );

  updateHeader();

  /* Мобильное меню */

  var burger = qs("#burger");
  var mobileMenu = qs("#mobile-menu");
  var menuOpen = false;

  function animateMobileMenu(open) {
    if (!window.anime || !mobileMenu) {
      return;
    }

    var items = qsa(".mnav__item, .mobile-menu__bottom", mobileMenu);
    window.anime.remove(items);

    if (open) {
      window.anime({
        targets: items,
        opacity: [0, 1],
        translateY: [18, 0],
        delay: window.anime.stagger(45, { start: 60 }),
        duration: 260,
        easing: "easeOutCubic"
      });
    } else {
      window.anime({
        targets: items,
        opacity: 0,
        translateY: -8,
        delay: window.anime.stagger(15),
        duration: 160,
        easing: "easeInQuad",
        complete: function () {
          items.forEach(function (item) {
            item.style.opacity = "";
            item.style.transform = "";
          });
        }
      });
    }
  }

  function setMenu(open) {
    if (menuOpen === open) {
      return;
    }

    menuOpen = open;

    burger.classList.toggle("is-active", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");

    mobileMenu.classList.toggle("is-open", open);
    mobileMenu.inert = !open;

    document.body.classList.toggle("menu-open", open);
    animateMobileMenu(open);

    if (open) {
      header.classList.add("is-scrolled");
      header.classList.remove("is-hidden");
    }
  }

  if (burger && mobileMenu) {
    burger.addEventListener("click", function () {
      setMenu(!menuOpen);
    });

    qsa("a", mobileMenu).forEach(function (link) {
      link.addEventListener("click", function () {
        setMenu(false);
      });
    });
  }

  qsa(".mnav__toggle").forEach(function (button) {
    button.addEventListener("click", function () {
      var item = button.closest(".mnav__item");
      if (!item) {
        return;
      }
      var open = item.classList.toggle("is-open");
      button.setAttribute("aria-expanded", String(open));
    });
  });

  /* Выпадающие меню в шапке (клик для тач-устройств и клавиатуры) */

  function closeDesktopDropdowns() {
    qsa(".nav__item--has-children.is-open").forEach(function (item) {
      item.classList.remove("is-open");
      var toggle = qs(".nav__toggle", item);
      if (toggle) {
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  qsa(".nav__item--has-children").forEach(function (item) {
    var toggle = qs(".nav__toggle", item);

    if (!toggle) {
      return;
    }

    toggle.addEventListener("click", function (event) {
      event.stopPropagation();

      var willOpen = !item.classList.contains("is-open");
      closeDesktopDropdowns();

      item.classList.toggle("is-open", willOpen);
      toggle.setAttribute("aria-expanded", String(willOpen));
    });
  });

  document.addEventListener("click", function (event) {
    if (!event.target.closest(".nav__item--has-children")) {
      closeDesktopDropdowns();
    }
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      closeDesktopDropdowns();
      if (menuOpen) {
        setMenu(false);
        burger.focus();
      }
    }
  });

  var desktopQuery = window.matchMedia("(min-width: 992px)");
  var handleDesktopChange = function (event) {
    if (event.matches && menuOpen) {
      setMenu(false);
    }
  };

  if (typeof desktopQuery.addEventListener === "function") {
    desktopQuery.addEventListener("change", handleDesktopChange);
  } else if (typeof desktopQuery.addListener === "function") {
    desktopQuery.addListener(handleDesktopChange);
  }

  /* FAQ */

  var faqItems = qsa(".faq__item");

  faqItems.forEach(function (item) {
    var question = qs(".faq__question", item);

    if (!question) {
      return;
    }

    question.addEventListener("click", function () {
      var isOpen = item.classList.contains("is-open");

      faqItems.forEach(function (other) {
        other.classList.remove("is-open");
        var otherQuestion = qs(".faq__question", other);
        if (otherQuestion) {
          otherQuestion.setAttribute("aria-expanded", "false");
        }
      });

      if (!isOpen) {
        item.classList.add("is-open");
        question.setAttribute("aria-expanded", "true");
      }
    });
  });

  /* Слайдер отзывов */

  var track = qs("#reviewsTrack");
  var viewport = qs(".reviews__viewport");
  var currentLabel = qs("#reviewCurrent");
  var totalLabel = qs("#reviewTotal");

  if (track && currentLabel && totalLabel) {
    var slides = qsa(".review", track);
    var total = slides.length;
    var index = 0;

    var pad = function (number) {
      return String(number).padStart(2, "0");
    };

    totalLabel.textContent = pad(total);

    var goTo = function (nextIndex) {
      index = (nextIndex + total) % total;
      track.style.transform = "translateX(-" + index * 100 + "%)";
      currentLabel.textContent = pad(index + 1);

      slides.forEach(function (slide, slideIndex) {
        slide.setAttribute("aria-hidden", String(slideIndex !== index));
      });
    };

    var prevButton = qs("#reviewPrev");
    var nextButton = qs("#reviewNext");

    if (prevButton) {
      prevButton.addEventListener("click", function () {
        goTo(index - 1);
      });
    }

    if (nextButton) {
      nextButton.addEventListener("click", function () {
        goTo(index + 1);
      });
    }

    if (viewport) {
      var startX = null;

      viewport.addEventListener("pointerdown", function (event) {
        startX = event.clientX;
      });

      viewport.addEventListener("pointerup", function (event) {
        if (startX === null) {
          return;
        }
        var delta = event.clientX - startX;
        if (Math.abs(delta) > 45) {
          goTo(index + (delta < 0 ? 1 : -1));
        }
        startX = null;
      });

      viewport.addEventListener("pointercancel", function () {
        startX = null;
      });
    }

    goTo(0);
  }

  /* Форма заявки */

  var form = qs("#supportForm");
  var status = qs("#formStatus");

  if (form && status) {
    var nameField = qs("#field-name");
    var phoneField = qs("#field-phone");
    var emailField = qs("#field-email");
    var agreementField = qs('input[name="agreement"]', form);
    var agreementLabel = agreementField ? agreementField.closest(".form__checkbox") : null;

    var markInvalid = function (field) {
      if (field) {
        field.classList.add("is-invalid");
      }
    };

    var validate = function () {
      var valid = true;

      if (!nameField || nameField.value.trim().length < 2) {
        markInvalid(nameField);
        valid = false;
      }

      var phoneDigits = phoneField ? phoneField.value.replace(/\D/g, "") : "";
      if (phoneDigits.length < 10) {
        markInvalid(phoneField);
        valid = false;
      }

      var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
      if (!emailField || !emailPattern.test(emailField.value.trim())) {
        markInvalid(emailField);
        valid = false;
      }

      if (agreementLabel) {
        var agreementInvalid = !(agreementField && agreementField.checked);
        agreementLabel.classList.toggle("is-invalid", agreementInvalid);
        if (agreementInvalid) {
          valid = false;
        }
      }

      return valid;
    };

    var submitButton = qs(".form__submit", form);

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      if (!validate()) {
        status.classList.add("is-error");
        status.textContent = "Пожалуйста, заполните обязательные поля и подтвердите согласие.";
        return;
      }

      if (submitButton) {
        submitButton.disabled = true;
        submitButton.classList.add("is-loading");
      }

      status.classList.remove("is-error");
      status.textContent = "Отправляем заявку...";

      fetch(FORM_ENDPOINT, { cache: "no-store" })
        .then(function (response) {
          if (!response.ok) {
            throw new Error("HTTP " + response.status);
          }

          status.textContent = "Спасибо! Заявка отправлена — менеджер свяжется с вами в ближайшее время.";

          qsa(".is-invalid", form).forEach(function (field) {
            field.classList.remove("is-invalid");
          });

          form.reset();
        })
        .catch(function () {
          status.classList.add("is-error");
          status.textContent = "Не удалось отправить форму. Пожалуйста, отправьте ее еще раз.";
        })
        .then(function () {
          if (submitButton) {
            submitButton.disabled = false;
            submitButton.classList.remove("is-loading");
          }
        });
    });

    form.addEventListener("input", function (event) {
      event.target.classList.remove("is-invalid");
      if (agreementLabel && event.target === agreementField) {
        agreementLabel.classList.remove("is-invalid");
      }
      if (status.classList.contains("is-error")) {
        status.textContent = "";
        status.classList.remove("is-error");
      }
    });
  }

  /* Видео в шапке пауза вне экрана, экономия ресурсов */

  var video = qs(".hero__video");
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  if (video) {
    var playVideo = function () {
      video.muted = true;
      var promise = video.play();
      if (promise && typeof promise.catch === "function") {
        promise.catch(function () {});
      }
    };

    if (reducedMotion.matches) {
      video.pause();
    } else if ("IntersectionObserver" in window) {
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              playVideo();
            } else {
              video.pause();
            }
          });
        },
        { threshold: 0.05 }
      );

      observer.observe(video);
    } else {
      playVideo();
    }
  }
})();
