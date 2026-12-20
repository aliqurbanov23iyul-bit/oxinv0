// A local, fixed example only. No editable credential fields, forms or identity SDKs.
;(() => {
  const panel = document.getElementById('access')
  const inside = selector => panel.querySelector(selector)
  const tabs = [...panel.querySelectorAll('[role="tab"]')]
  const status = inside('.accessStatus')
  const eye = inside('#showSample')
  const remember = inside('.remember input')
  let registering = false
  let trigger
  let dismissTimer

  function revealSample(visible) {
    eye.setAttribute('aria-pressed', visible)
    eye.setAttribute('aria-label', visible ? OX.t('ui.hide.password') : OX.t('ui.show.password'))
    inside('#demoPass').textContent = visible ? OX.t('ui.samplepassword') : '••••••••••'
  }

  function selectTab(register, focus = true) {
    registering = register
    const activeTab = tabs[Number(register)]
    panel.classList.toggle('register', register)
    for (const tab of tabs) {
      tab.setAttribute('aria-selected', tab === activeTab)
      tab.tabIndex = tab === activeTab ? 0 : -1
    }
    inside('#accountPreview').setAttribute('aria-labelledby', activeTab.id)
    inside('.accessMain').textContent = register ? OX.t('ui.sign.up.339') : OX.t('ui.sign.in.38')
    inside('.remember').hidden = register
    inside('.forgot').hidden = register
    inside('.swapLine span').textContent = register ? OX.t('ui.already.have.an.account') : OX.t('ui.no.account.yet')
    inside('.swapTab').textContent = register ? OX.t('ui.sign.in.29') : OX.t('ui.sign.up.44')
    status.textContent = ''
    remember.checked = false
    revealSample(false)
    inside('.accessBody').scrollTop = 0
    if (focus) activeTab.focus({preventScroll:true})
  }

  function explain(text) {
    status.textContent = text
    status.scrollIntoView({block:'nearest', behavior:'instant'})
  }

  function dismiss() {
    if (panel.classList.contains('leaving')) return
    if (reduced.matches) return panel.close()
    panel.classList.add('leaving')
    dismissTimer = setTimeout(() => panel.close(), 230)
  }

  for (const button of document.querySelectorAll('[data-access]')) {
    button.addEventListener('click', () => {
      if (!menu.hidden) setMenu(false, false)
      clearTimeout(dismissTimer)
      panel.classList.remove('leaving')
      trigger = button.classList.contains('mobileLogin') ? document.getElementById('toggle') : button
      selectTab(button.dataset.access === 'register', false)
      document.body.classList.add('lock')
      panel.showModal()
      inside('.accessBody').scrollTop = 0
      inside('[aria-selected="true"]').focus({preventScroll:true})
    })
  }
  panel.addEventListener('cancel', event => { event.preventDefault(); dismiss() })
  panel.addEventListener('click', event => {
    if (event.target === panel && event.clientX < panel.getBoundingClientRect().left) dismiss()
  })
  panel.addEventListener('close', () => {
    if(panel.open)return
    clearTimeout(dismissTimer)
    panel.classList.remove('leaving')
    document.body.classList.remove('lock')
    selectTab(false, false)
    trigger?.focus({preventScroll:true})
  })
  inside('.accessClose').onclick = dismiss
  panel.addEventListener('keydown', event => {
    event.stopPropagation()
    if (event.key !== 'Tab') return
    const first = inside('.accessClose')
    const last = inside('.swapTab')
    if (event.shiftKey && document.activeElement === first || !event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      ;(event.shiftKey ? last : first).focus()
    }
  })
  tabs.forEach((tab, index) => {
    tab.onclick = () => selectTab(index === 1)
    tab.onkeydown = event => {
      if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return
      event.preventDefault()
      selectTab(event.key === 'End' || (event.key !== 'Home' && !registering))
    }
  })
  inside('.swapTab').onclick = () => selectTab(!registering)
  eye.onclick = () => revealSample(eye.getAttribute('aria-pressed') !== 'true')
  inside('.accessMain').onclick = () => explain(registering
    ? OX.t('ui.registration.is.unavailable.no.account')
    : OX.t('ui.sign.in.is.unavailable.no'))
  inside('.forgot').onclick = () => explain(OX.t('ui.password.reset.is.unavailable.no'))
  for (const button of panel.querySelectorAll('[data-provider]')) {
    button.onclick = () => explain(button.dataset.provider + (" "+OX.t('ui.is.unavailable.accounts.cannot.be')))
  }
})()