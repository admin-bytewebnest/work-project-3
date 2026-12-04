
document.querySelectorAll('.custom-select').forEach((select, index) => {

  const trigger = select.querySelector('.custom-select__trigger');
  const valueElement = select.querySelector('.custom-select__value');

  const wrapper = select.querySelector('.custom-select__wrapper');
  const dropdown = select.querySelector('.custom-select__dropdown');

  const options = [...dropdown.querySelectorAll('.custom-select__option')];

  const required = select.dataset.required === 'true';
  const disabled = select.hasAttribute('data-disabled');

  const name = select.dataset.name;
  const placeholder = select.dataset.placeholder || 'Choose an option';

  // Уникальный ID
  const id = `custom-select-${index}`;

  dropdown.id = `${id}-list`;
  trigger.id = `${id}-trigger`;

  trigger.setAttribute('aria-controls', dropdown.id);

  // Создаём скрытое поле формы
  const input = document.createElement('input');

  input.type = 'hidden';
  input.name = name || '';
  input.disabled = disabled;
  input.className = 'custom-select__input';

  select.append(input);

  // Начальное состояние
  const initialOption = options.find(option =>
    option.getAttribute('aria-selected') === 'true' &&
    option.getAttribute('aria-disabled') !== 'true'
  );

  let activeIndex = -1;


  // Получаем доступные пункты
  function getAvailableOptions() {

    return options.filter(option =>
      option.getAttribute('aria-disabled') !== 'true'
    );

  }


  // Получаем выбранный пункт
  function getSelectedOption() {

    return options.find(option =>
      option.getAttribute('aria-selected') === 'true' &&
      option.getAttribute('aria-disabled') !== 'true'
    );

  }


  // Обновление значения
  function updateValue(option) {

    options.forEach(item => {
      item.setAttribute('aria-selected', 'false');
    });

    if (option) {

      option.setAttribute('aria-selected', 'true');

      valueElement.textContent = option.textContent.trim();

      input.value = option.dataset.value || '';

      activeIndex = options.indexOf(option);

    } else {

      valueElement.textContent = placeholder;

      input.value = '';

      activeIndex = -1;

    }

    select.classList.remove('is-invalid');

  }


  // Инициализация
  updateValue(initialOption);


  // Расчёт высоты обёртки
  function updateDropdownHeight() {

    if (dropdown.hidden) {

      wrapper.style.height = '0px';

      return;

    }

    wrapper.style.height = `${wrapper.scrollHeight}px`;

  }


  // Закрытие других списков
  function closeOtherSelects() {

    document.querySelectorAll('.custom-select.is-open').forEach(item => {

      if (item === select) return;

      const otherDropdown = item.querySelector('.custom-select__dropdown');
      const otherWrapper = item.querySelector('.custom-select__wrapper');
      const otherTrigger = item.querySelector('.custom-select__trigger');

      otherWrapper.style.height = '0px';

      item.classList.remove('is-open');

      otherTrigger.setAttribute('aria-expanded', 'false');
      otherTrigger.removeAttribute('aria-activedescendant');

      item.querySelectorAll('.custom-select__option').forEach(option => {
        option.classList.remove('is-active');
      });

      otherWrapper.addEventListener('transitionend', function handler(event) {

        if (event.propertyName !== 'height') return;

        otherWrapper.removeEventListener('transitionend', handler);

        if (!item.classList.contains('is-open')) {
          otherDropdown.hidden = true;
        }

      });

    });

  }


  // Подсветка активного пункта
  function setActiveOption(index) {

    const option = options[index];

    if (!option || !getAvailableOptions().includes(option)) return;

    activeIndex = index;

    options.forEach(item => {
      item.classList.remove('is-active');
    });

    option.classList.add('is-active');

    trigger.setAttribute(
      'aria-activedescendant',
      option.id
    );

    option.scrollIntoView({
      block: 'nearest'
    });

  }


  // Открытие списка
  function openSelect() {

    if (trigger.disabled || disabled) return;

    closeOtherSelects();

    dropdown.hidden = false;

    select.classList.add('is-open');

    trigger.setAttribute('aria-expanded', 'true');

    // Сначала обновляем размеры после отображения меню
    wrapper.style.height = '0px';

    wrapper.getBoundingClientRect();

    updateDropdownHeight();

    const selected = getSelectedOption();

    const available = getAvailableOptions();

    activeIndex = selected
      ? options.indexOf(selected)
      : available.length
        ? options.indexOf(available[0])
        : -1;

    if (activeIndex !== -1) {
      setActiveOption(activeIndex);
    }

  }


  // Закрытие списка
  function closeSelect(returnFocus = false) {

    if (dropdown.hidden) return;

    wrapper.style.height = '0px';

    select.classList.remove('is-open');

    trigger.setAttribute('aria-expanded', 'false');

    trigger.removeAttribute('aria-activedescendant');

    options.forEach(option => {
      option.classList.remove('is-active');
    });

    // Скрываем меню после завершения анимации
    const handleTransition = event => {

      if (event.propertyName !== 'height') return;

      wrapper.removeEventListener('transitionend', handleTransition);

      if (!select.classList.contains('is-open')) {
        dropdown.hidden = true;
      }

    };

    wrapper.addEventListener('transitionend', handleTransition);

    if (returnFocus) {
      trigger.focus();
    }

  }


  // Выбор пункта
  function selectOption(option) {

    if (
      !option ||
      option.getAttribute('aria-disabled') === 'true'
    ) return;

    updateValue(option);

    closeSelect(true);

  }


  // Клик по кнопке
  trigger.addEventListener('click', () => {

    if (dropdown.hidden) {
      openSelect();
    } else {
      closeSelect();
    }

  });


  // Клик по пунктам
  options.forEach((option, optionIndex) => {

    option.id = `${id}-option-${optionIndex}`;

    option.addEventListener('click', () => {
      selectOption(option);
    });

  });


  // Навигация клавиатурой
  trigger.addEventListener('keydown', event => {

    if (event.key === 'ArrowDown') {

      event.preventDefault();

      if (dropdown.hidden) {
        openSelect();
      } else {
        moveOption(1);
      }

    }

    if (event.key === 'ArrowUp') {

      event.preventDefault();

      if (dropdown.hidden) {
        openSelect();
        moveOption(-1);
      } else {
        moveOption(-1);
      }

    }

    if (event.key === 'Home' && !dropdown.hidden) {

      event.preventDefault();

      const first = getAvailableOptions()[0];

      if (first) {
        setActiveOption(options.indexOf(first));
      }

    }

    if (event.key === 'End' && !dropdown.hidden) {

      event.preventDefault();

      const available = getAvailableOptions();

      const last = available[available.length - 1];

      if (last) {
        setActiveOption(options.indexOf(last));
      }

    }

    if (event.key === 'Enter' || event.key === ' ') {

      event.preventDefault();

      if (dropdown.hidden) {
        openSelect();
      } else {
        selectOption(options[activeIndex]);
      }

    }

    if (event.key === 'Escape' && !dropdown.hidden) {

      event.preventDefault();

      closeSelect(true);

    }

  });


  // Перемещение по пунктам
  function moveOption(direction) {

    const available = getAvailableOptions();

    if (!available.length) return;

    let current = available.findIndex(option =>
      options.indexOf(option) === activeIndex
    );

    current = current === -1
      ? (direction > 0 ? 0 : available.length - 1)
      : (current + direction + available.length) % available.length;

    setActiveOption(options.indexOf(available[current]));

  }


  // Закрытие при клике за пределами
  document.addEventListener('click', event => {

    if (!select.contains(event.target) && !dropdown.hidden) {
      closeSelect();
    }

  });


  // Проверка обязательного поля при отправке формы
  const form = select.closest('form');

  if (form) {

    form.addEventListener('submit', event => {

      if (required && !input.value) {

        event.preventDefault();

        select.classList.add('is-invalid');

        trigger.focus();

      }

    });


    // Сброс формы
    form.addEventListener('reset', () => {

      setTimeout(() => {

        updateValue(initialOption);

        closeSelect();

        select.classList.remove('is-invalid');

      }, 0);

    });

  }


  // Дополнительное событие при изменении значения
  input.addEventListener('change', () => {
    select.dispatchEvent(new CustomEvent('custom-select-change', {
      bubbles: true,
      detail: {
        value: input.value
      }
    }));
  });


  // Отключённый список
  if (disabled) {
    trigger.disabled = true;
  }

});
