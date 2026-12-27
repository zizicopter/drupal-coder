/* Всплывающая контактная форма на Vue 3 с управлением состоянием через Vuex 4
   Для подключения сервиса сохранения форм замените FORM_ENDPOINT и FORM_METHOD */

(function () {
  "use strict";

  var FORM_ENDPOINT = "data/form-response.json";
  var FORM_METHOD = "GET";
  var EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  if (!window.Vue || !window.Vuex) {
    return;
  }

  var emptyForm = function () {
    return {
      name: "",
      phone: "",
      email: "",
      comment: "",
      agreement: false
    };
  };

  var store = window.Vuex.createStore({
    state: function () {
      return {
        open: false,
        animating: false,
        submitting: false,
        error: "",
        success: "",
        errors: {},
        form: emptyForm()
      };
    },
    mutations: {
      setOpen: function (state, value) {
        state.open = value;
      },
      setAnimating: function (state, value) {
        state.animating = value;
      },
      setSubmitting: function (state, value) {
        state.submitting = value;
      },
      setError: function (state, value) {
        state.error = value;
      },
      setSuccess: function (state, value) {
        state.success = value;
      },
      setErrors: function (state, errors) {
        state.errors = errors;
      },
      updateField: function (state, payload) {
        state.form[payload.name] = payload.value;
        delete state.errors[payload.name];
        state.error = "";
        state.success = "";
      },
      resetForm: function (state) {
        state.form = emptyForm();
        state.errors = {};
      }
    },
    actions: {
      openPopup: function (context) {
        context.commit("setAnimating", true);
        context.commit("setError", "");
        context.commit("setSuccess", "");
        context.commit("setOpen", true);
      },
      closePopup: function (context) {
        context.commit("setOpen", false);
        context.commit("setAnimating", false);
      },
      submitForm: function (context) {
        var state = context.state;
        var errors = {};

        if (state.form.name.trim().length < 2) {
          errors.name = true;
        }
        if (state.form.phone.replace(/\D/g, "").length < 10) {
          errors.phone = true;
        }
        if (!EMAIL_PATTERN.test(state.form.email.trim())) {
          errors.email = true;
        }
        if (!state.form.agreement) {
          errors.agreement = true;
        }

        if (Object.keys(errors).length > 0) {
          context.commit("setErrors", errors);
          context.commit("setError", "Пожалуйста, заполните обязательные поля и подтвердите согласие.");
          context.commit("setSuccess", "");
          return Promise.resolve(false);
        }

        context.commit("setErrors", {});
        context.commit("setError", "");
        context.commit("setSuccess", "");
        context.commit("setSubmitting", true);
        context.commit("setAnimating", true);

        var options = { cache: "no-store" };
        if (FORM_METHOD.toUpperCase() === "POST") {
          options.method = "POST";
          options.headers = { "Content-Type": "application/json" };
          options.body = JSON.stringify(state.form);
        }

        return fetch(FORM_ENDPOINT, options)
          .then(function (response) {
            if (!response.ok) {
              throw new Error("HTTP " + response.status);
            }
            context.commit("setSuccess", "Спасибо! Заявка отправлена — менеджер свяжется с вами в ближайшее время.");
            context.commit("resetForm");
            return true;
          })
          .catch(function () {
            context.commit("setError", "Не удалось отправить форму. Пожалуйста, отправьте ее еще раз.");
            return false;
          })
          .then(function (result) {
            context.commit("setSubmitting", false);
            context.commit("setAnimating", false);
            return result;
          });
      }
    }
  });

  var app = window.Vue.createApp({
    store: store,
    computed: {
      open: function () {
        return this.$store.state.open;
      },
      animating: function () {
        return this.$store.state.animating;
      },
      submitting: function () {
        return this.$store.state.submitting;
      },
      error: function () {
        return this.$store.state.error;
      },
      success: function () {
        return this.$store.state.success;
      },
      errors: function () {
        return this.$store.state.errors;
      },
      form: function () {
        return this.$store.state.form;
      }
    },
    watch: {
      open: function (value) {
        document.body.classList.toggle("popup-open", value);
      }
    },
    methods: {
      closePopup: function () {
        this.$store.dispatch("closePopup");
      },
      submitForm: function () {
        this.$store.dispatch("submitForm");
      },
      updateField: function (name, event) {
        var value = event.target.type === "checkbox" ? event.target.checked : event.target.value;
        this.$store.commit("updateField", { name: name, value: value });
      }
    },
    template: [
      "<Transition name='popup'>",
      "  <div v-if='open' class='popup' role='dialog' aria-modal='true' aria-labelledby='popupTitle' @click.self='closePopup'>",
      "    <div class='popup__dialog'>",
      "      <button class='popup__close' type='button' aria-label='Закрыть форму' @click='closePopup'>&times;</button>",
      "      <p class='section__eyebrow'>Контакты</p>",
      "      <h2 class='popup__title' id='popupTitle'>Связь с нами</h2>",
      "      <p class='popup__lead'>Оставьте контакты и опишите задачу — ответим в рабочее время.</p>",
      "      <form class='form' novalidate @submit.prevent='submitForm'>",
      "        <div class='form__field'>",
      "          <label class='form__label' for='popup-name'>Имя</label>",
      "          <input class='form__input' :class=\"{'is-invalid': errors.name}\" id='popup-name' name='name' type='text' autocomplete='name' placeholder='Ваше имя' :value='form.name' @input='updateField(\"name\", $event)' required>",
      "        </div>",
      "        <div class='form__field'>",
      "          <label class='form__label' for='popup-phone'>Телефон</label>",
      "          <input class='form__input' :class=\"{'is-invalid': errors.phone}\" id='popup-phone' name='phone' type='tel' autocomplete='tel' inputmode='tel' placeholder='+7 (999) 999-99-99' :value='form.phone' @input='updateField(\"phone\", $event)' required>",
      "        </div>",
      "        <div class='form__field'>",
      "          <label class='form__label' for='popup-email'>E-mail</label>",
      "          <input class='form__input' :class=\"{'is-invalid': errors.email}\" id='popup-email' name='email' type='email' autocomplete='email' placeholder='name@example.ru' :value='form.email' @input='updateField(\"email\", $event)' required>",
      "        </div>",
      "        <div class='form__field'>",
      "          <label class='form__label' for='popup-comment'>Комментарий</label>",
      "          <textarea class='form__input form__input--area' id='popup-comment' name='comment' rows='4' placeholder='Опишите задачу' :value='form.comment' @input='updateField(\"comment\", $event)'></textarea>",
      "        </div>",
      "        <label class='form__checkbox' :class=\"{'is-invalid': errors.agreement}\">",
      "          <input class='form__checkbox-input' type='checkbox' name='agreement' :checked='form.agreement' @change='updateField(\"agreement\", $event)' required>",
      "          <span class='form__checkbox-box' aria-hidden='true'></span>",
      "          <span class='form__checkbox-text'>Согласен на обработку персональных данных</span>",
      "        </label>",
      "        <button class='btn btn--primary btn--full form__submit' :class=\"{'is-loading': submitting}\" type='submit' :disabled='submitting'>{{ submitting ? \"Отправляем\" : \"Отправить\" }}</button>",
      "        <p class='form__status' :class=\"{'is-error': error}\" role='status' aria-live='polite'>{{ error || success }}</p>",
      "      </form>",
      "    </div>",
      "  </div>",
      "</Transition>"
    ].join("\n")
  });

  app.use(store);
  app.mount("#popup-app");

  document.querySelectorAll("[data-popup-open]").forEach(function (button) {
    button.addEventListener("click", function () {
      store.dispatch("openPopup");
    });
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && store.state.open) {
      store.dispatch("closePopup");
    }
  });

  window.DrupalCoderPopup = {
    app: app,
    store: store,
    endpoint: FORM_ENDPOINT
  };
})();
