import { labels } from './labels';
import loginLogo from './logos/login.svg';
import menuLogo from './logos/menu.svg';

const loginText = {
  en: {
    'Auth.form.welcome.title': 'Welcome to HDMI',
    'Auth.form.welcome.subtitle': 'Log in to your HDMI account',
  },
  vi: {
    'Auth.form.welcome.title': 'Chào mừng đến với HDMI',
    'Auth.form.welcome.subtitle': 'Đăng nhập vào tài khoản HDMI của bạn',
  },
};

export default {
  config: {
    auth: { logo: loginLogo },
    menu: { logo: menuLogo },
    locales: ['vi'],
    // Same field labels for every admin language: the content itself is in Vietnamese.
    translations: { en: { ...labels, ...loginText.en }, vi: { ...labels, ...loginText.vi } },
  },
  bootstrap() {},
};
