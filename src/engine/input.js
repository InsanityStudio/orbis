// Unified Keyboard + DualShock 4 / DualSense / Xbox Gamepad Input Manager
// Polled inside the 240Hz requestAnimationFrame loop for <4.17ms input latency.

export class OrbisInputManager {
  constructor(onAction) {
    this.onAction = onAction;
    this.connectedGamepadName = null;
    this.prevButtons = new Uint8Array(24);
    this.axisDirX = 0;
    this.axisDirY = 0;
    this.axisRepeatAt = 0;
    this.psHoldStart = 0;
    this.psHoldFired = false;

    this._onKeyDown = this._onKeyDown.bind(this);
    this._onGamepadConnected = this._onGamepadConnected.bind(this);
    this._onGamepadDisconnected = this._onGamepadDisconnected.bind(this);

    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('gamepadconnected', this._onGamepadConnected);
    window.addEventListener('gamepaddisconnected', this._onGamepadDisconnected);
  }

  _onGamepadConnected(e) {
    const gp = e.gamepad;
    this.connectedGamepadName = this._formatGamepadName(gp.id);
    this.onAction('gamepad-change', { connected: true, name: this.connectedGamepadName });
  }

  _onGamepadDisconnected() {
    this.connectedGamepadName = null;
    this.onAction('gamepad-change', { connected: false, name: 'Keyboard / Mouse' });
  }

  _formatGamepadName(id) {
    const lower = id.toLowerCase();
    if (lower.includes('dualsense') || lower.includes('0ce6')) return 'DualSense Wireless';
    if (lower.includes('dualshock') || lower.includes('05c4') || lower.includes('09cc') || lower.includes('wireless controller')) {
      return 'DUALSHOCK 4';
    }
    if (lower.includes('xbox')) return 'Xbox Controller';
    return id.split('(')[0].trim().slice(0, 24) || 'Gamepad Connected';
  }

  _onKeyDown(e) {
    // Do not hijack typing when focused inside an actual input/textarea
    const tag = document.activeElement?.tagName;
    if ((tag === 'INPUT' || tag === 'TEXTAREA') && e.key !== 'Escape') {
      return;
    }

    // Alt+1..4 => Switch Player 1..4 (OpenOrbis-OS binding)
    if (e.altKey && ['1', '2', '3', '4'].includes(e.key)) {
      e.preventDefault();
      this.onAction('switch-player', { index: Number(e.key) - 1 });
      return;
    }

    switch (e.key) {
      case 'ArrowLeft':
      case 'a':
      case 'A':
        e.preventDefault();
        this.onAction('left');
        break;
      case 'ArrowRight':
      case 'd':
      case 'D':
        e.preventDefault();
        this.onAction('right');
        break;
      case 'ArrowUp':
      case 'w':
      case 'W':
        e.preventDefault();
        if (!e.repeat) this.onAction('up');
        break;
      case 'ArrowDown':
      case 's':
      case 'S':
        e.preventDefault();
        if (!e.repeat) this.onAction('down');
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        this.onAction('cross');
        break;
      case 'Escape':
      case 'Backspace':
        e.preventDefault();
        this.onAction('circle');
        break;
      case 't':
      case 'T':
        e.preventDefault();
        this.onAction('triangle');
        break;
      case 'x':
      case 'X':
        e.preventDefault();
        this.onAction('square');
        break;
      case 'Tab':
      case 'o':
      case 'O':
        e.preventDefault();
        this.onAction('options');
        break;
      case 'q':
      case 'Q':
      case 'Home':
        e.preventDefault();
        this.onAction('l1');
        break;
      case 'e':
      case 'E':
      case 'End':
        e.preventDefault();
        this.onAction('r1');
        break;
      case 'F1':
        e.preventDefault();
        this.onAction('quick-menu');
        break;
      case 'F3':
        e.preventDefault();
        this.onAction('install-pkg');
        break;
      case 'F4':
        e.preventDefault();
        this.onAction('goldhen');
        break;
      case 'F9':
      case 'PrintScreen':
        e.preventDefault();
        this.onAction('share');
        break;
      case 'm':
      case 'M':
        e.preventDefault();
        this.onAction('mute');
        break;
      default:
        break;
    }
  }

  pollGamepad(now) {
    if (!navigator.getGamepads) return;
    const pads = navigator.getGamepads();
    let gp = null;
    for (let i = 0; i < pads.length; i++) {
      if (pads[i] && pads[i].connected) {
        gp = pads[i];
        break;
      }
    }
    if (!gp) return;

    if (!this.connectedGamepadName) {
      this.connectedGamepadName = this._formatGamepadName(gp.id);
      this.onAction('gamepad-change', { connected: true, name: this.connectedGamepadName });
    }

    // Standard Gamepad Mapping (W3C Standard / DualShock 4 / DualSense / Xbox)
    const pressed = (idx) => Boolean(gp.buttons[idx]?.pressed);
    const justPressed = (idx) => {
      const cur = pressed(idx) ? 1 : 0;
      const was = this.prevButtons[idx];
      this.prevButtons[idx] = cur;
      return cur === 1 && was === 0;
    };

    if (justPressed(0)) this.onAction('cross');
    if (justPressed(1)) this.onAction('circle');
    if (justPressed(2)) this.onAction('square');
    if (justPressed(3)) this.onAction('triangle');
    if (justPressed(4)) this.onAction('l1');
    if (justPressed(5)) this.onAction('r1');
    if (justPressed(8)) this.onAction('share');
    if (justPressed(9)) this.onAction('options');
    if (justPressed(12)) this.onAction('up');
    if (justPressed(13)) this.onAction('down');
    if (justPressed(14)) this.onAction('left');
    if (justPressed(15)) this.onAction('right');

    // PS / Guide button (16): Short press = Home/Suspend, Hold > 450ms = Quick Menu
    const psDown = pressed(16);
    const psWas = this.prevButtons[16] === 1;
    this.prevButtons[16] = psDown ? 1 : 0;

    if (psDown && !psWas) {
      this.psHoldStart = now;
      this.psHoldFired = false;
    } else if (psDown && !this.psHoldFired && now - this.psHoldStart > 450) {
      this.psHoldFired = true;
      this.onAction('quick-menu');
    } else if (!psDown && psWas && !this.psHoldFired) {
      this.onAction('ps-home');
    }

    // Left stick navigation with deadzone & crisp repeat rate
    const ax = gp.axes[0] || 0;
    const ay = gp.axes[1] || 0;
    const dx = Math.abs(ax) > 0.45 ? Math.sign(ax) : 0;
    const dy = Math.abs(ay) > 0.45 ? Math.sign(ay) : 0;

    if (dx !== this.axisDirX || dy !== this.axisDirY) {
      this.axisDirX = dx;
      this.axisDirY = dy;
      if (dx < 0) this.onAction('left');
      else if (dx > 0) this.onAction('right');
      else if (dy < 0) this.onAction('up');
      else if (dy > 0) this.onAction('down');
      this.axisRepeatAt = now + 260;
    } else if ((dx !== 0 || dy !== 0) && now >= this.axisRepeatAt) {
      if (dx < 0) this.onAction('left');
      else if (dx > 0) this.onAction('right');
      else if (dy < 0) this.onAction('up');
      else if (dy > 0) this.onAction('down');
      this.axisRepeatAt = now + 115;
    }
  }
}
