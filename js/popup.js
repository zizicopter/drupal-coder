(() => {
  // drupal-coder-project/js/popup-src.js
  (function() {
    "use strict";
    var FORM_ENDPOINT = "data/form-response.json";
    var FORM_METHOD = "GET";
    var EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!window.Vue || !window.Vuex) {
      return;
    }
    var emptyForm = function() {
      return {
        name: "",
        phone: "",
        email: "",
        comment: "",
        agreement: false
      };
    };
    var store = window.Vuex.createStore({
      state: function() {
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
        setOpen: function(state, value) {
          state.open = value;
        },
        setAnimating: function(state, value) {
          state.animating = value;
        },
        setSubmitting: function(state, value) {
          state.submitting = value;
        },
        setError: function(state, value) {
          state.error = value;
        },
        setSuccess: function(state, value) {
          state.success = value;
        },
        setErrors: function(state, errors) {
          state.errors = errors;
        },
        updateField: function(state, payload) {
          state.form[payload.name] = payload.value;
          delete state.errors[payload.name];
          state.error = "";
          state.success = "";
        },
        resetForm: function(state) {
          state.form = emptyForm();
          state.errors = {};
        }
      },
      actions: {
        openPopup: function(context) {
          context.commit("setAnimating", true);
          context.commit("setError", "");
          context.commit("setSuccess", "");
          context.commit("setOpen", true);
        },
        closePopup: function(context) {
          context.commit("setOpen", false);
          context.commit("setAnimating", false);
        },
        submitForm: function(context) {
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
            context.commit("setError", "\u041F\u043E\u0436\u0430\u043B\u0443\u0439\u0441\u0442\u0430, \u0437\u0430\u043F\u043E\u043B\u043D\u0438\u0442\u0435 \u043E\u0431\u044F\u0437\u0430\u0442\u0435\u043B\u044C\u043D\u044B\u0435 \u043F\u043E\u043B\u044F \u0438 \u043F\u043E\u0434\u0442\u0432\u0435\u0440\u0434\u0438\u0442\u0435 \u0441\u043E\u0433\u043B\u0430\u0441\u0438\u0435.");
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
          return fetch(FORM_ENDPOINT, options).then(function(response) {
            if (!response.ok) {
              throw new Error("HTTP " + response.status);
            }
            context.commit("setSuccess", "\u0421\u043F\u0430\u0441\u0438\u0431\u043E! \u0417\u0430\u044F\u0432\u043A\u0430 \u043E\u0442\u043F\u0440\u0430\u0432\u043B\u0435\u043D\u0430 \u2014 \u043C\u0435\u043D\u0435\u0434\u0436\u0435\u0440 \u0441\u0432\u044F\u0436\u0435\u0442\u0441\u044F \u0441 \u0432\u0430\u043C\u0438 \u0432 \u0431\u043B\u0438\u0436\u0430\u0439\u0448\u0435\u0435 \u0432\u0440\u0435\u043C\u044F.");
            context.commit("resetForm");
            return true;
          }).catch(function() {
            context.commit("setError", "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u043E\u0442\u043F\u0440\u0430\u0432\u0438\u0442\u044C \u0444\u043E\u0440\u043C\u0443. \u041F\u043E\u0436\u0430\u043B\u0443\u0439\u0441\u0442\u0430, \u043E\u0442\u043F\u0440\u0430\u0432\u044C\u0442\u0435 \u0435\u0435 \u0435\u0449\u0435 \u0440\u0430\u0437.");
            return false;
          }).then(function(result) {
            context.commit("setSubmitting", false);
            context.commit("setAnimating", false);
            return result;
          });
        }
      }
    });
    var app = window.Vue.createApp({
      store,
      computed: {
        open: function() {
          return this.$store.state.open;
        },
        animating: function() {
          return this.$store.state.animating;
        },
        submitting: function() {
          return this.$store.state.submitting;
        },
        error: function() {
          return this.$store.state.error;
        },
        success: function() {
          return this.$store.state.success;
        },
        errors: function() {
          return this.$store.state.errors;
        },
        form: function() {
          return this.$store.state.form;
        }
      },
      watch: {
        open: function(value) {
          document.body.classList.toggle("popup-open", value);
        }
      },
      methods: {
        closePopup: function() {
          this.$store.dispatch("closePopup");
        },
        submitForm: function() {
          this.$store.dispatch("submitForm");
        },
        updateField: function(name, event) {
          var value = event.target.type === "checkbox" ? event.target.checked : event.target.value;
          this.$store.commit("updateField", { name, value });
        }
      },
      template: [
        "<Transition name='popup'>",
        "  <div v-if='open' class='popup' role='dialog' aria-modal='true' aria-labelledby='popupTitle' @click.self='closePopup'>",
        "    <div class='popup__dialog'>",
        "      <button class='popup__close' type='button' aria-label='\u0417\u0430\u043A\u0440\u044B\u0442\u044C \u0444\u043E\u0440\u043C\u0443' @click='closePopup'>&times;</button>",
        "      <p class='section__eyebrow'>\u041A\u043E\u043D\u0442\u0430\u043A\u0442\u044B</p>",
        "      <h2 class='popup__title' id='popupTitle'>\u0421\u0432\u044F\u0437\u044C \u0441 \u043D\u0430\u043C\u0438</h2>",
        "      <p class='popup__lead'>\u041E\u0441\u0442\u0430\u0432\u044C\u0442\u0435 \u043A\u043E\u043D\u0442\u0430\u043A\u0442\u044B \u0438 \u043E\u043F\u0438\u0448\u0438\u0442\u0435 \u0437\u0430\u0434\u0430\u0447\u0443 \u2014 \u043E\u0442\u0432\u0435\u0442\u0438\u043C \u0432 \u0440\u0430\u0431\u043E\u0447\u0435\u0435 \u0432\u0440\u0435\u043C\u044F.</p>",
        "      <form class='form' novalidate @submit.prevent='submitForm'>",
        "        <div class='form__field'>",
        "          <label class='form__label' for='popup-name'>\u0418\u043C\u044F</label>",
        `          <input class='form__input' :class="{'is-invalid': errors.name}" id='popup-name' name='name' type='text' autocomplete='name' placeholder='\u0412\u0430\u0448\u0435 \u0438\u043C\u044F' :value='form.name' @input='updateField("name", $event)' required>`,
        "        </div>",
        "        <div class='form__field'>",
        "          <label class='form__label' for='popup-phone'>\u0422\u0435\u043B\u0435\u0444\u043E\u043D</label>",
        `          <input class='form__input' :class="{'is-invalid': errors.phone}" id='popup-phone' name='phone' type='tel' autocomplete='tel' inputmode='tel' placeholder='+7 (999) 999-99-99' :value='form.phone' @input='updateField("phone", $event)' required>`,
        "        </div>",
        "        <div class='form__field'>",
        "          <label class='form__label' for='popup-email'>E-mail</label>",
        `          <input class='form__input' :class="{'is-invalid': errors.email}" id='popup-email' name='email' type='email' autocomplete='email' placeholder='name@example.ru' :value='form.email' @input='updateField("email", $event)' required>`,
        "        </div>",
        "        <div class='form__field'>",
        "          <label class='form__label' for='popup-comment'>\u041A\u043E\u043C\u043C\u0435\u043D\u0442\u0430\u0440\u0438\u0439</label>",
        `          <textarea class='form__input form__input--area' id='popup-comment' name='comment' rows='4' placeholder='\u041E\u043F\u0438\u0448\u0438\u0442\u0435 \u0437\u0430\u0434\u0430\u0447\u0443' :value='form.comment' @input='updateField("comment", $event)'></textarea>`,
        "        </div>",
        `        <label class='form__checkbox' :class="{'is-invalid': errors.agreement}">`,
        `          <input class='form__checkbox-input' type='checkbox' name='agreement' :checked='form.agreement' @change='updateField("agreement", $event)' required>`,
        "          <span class='form__checkbox-box' aria-hidden='true'></span>",
        "          <span class='form__checkbox-text'>\u0421\u043E\u0433\u043B\u0430\u0441\u0435\u043D \u043D\u0430 \u043E\u0431\u0440\u0430\u0431\u043E\u0442\u043A\u0443 \u043F\u0435\u0440\u0441\u043E\u043D\u0430\u043B\u044C\u043D\u044B\u0445 \u0434\u0430\u043D\u043D\u044B\u0445</span>",
        "        </label>",
        `        <button class='btn btn--primary btn--full form__submit' :class="{'is-loading': submitting}" type='submit' :disabled='submitting'>{{ submitting ? "\u041E\u0442\u043F\u0440\u0430\u0432\u043B\u044F\u0435\u043C" : "\u041E\u0442\u043F\u0440\u0430\u0432\u0438\u0442\u044C" }}</button>`,
        `        <p class='form__status' :class="{'is-error': error}" role='status' aria-live='polite'>{{ error || success }}</p>`,
        "      </form>",
        "    </div>",
        "  </div>",
        "</Transition>"
      ].join("\n")
    });
    app.use(store);
    app.mount("#popup-app");
    document.querySelectorAll("[data-popup-open]").forEach(function(button) {
      button.addEventListener("click", function() {
        store.dispatch("openPopup");
      });
    });
    document.addEventListener("keydown", function(event) {
      if (event.key === "Escape" && store.state.open) {
        store.dispatch("closePopup");
      }
    });
    window.DrupalCoderPopup = {
      app,
      store,
      endpoint: FORM_ENDPOINT
    };
  })();
})();
//# sourceMappingURL=popup.js.map
