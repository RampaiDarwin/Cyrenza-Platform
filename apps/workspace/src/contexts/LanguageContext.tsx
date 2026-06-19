import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type Language = 'en' | 'es' | 'fr' | 'de' | 'pt' | 'zh' | 'ja' | 'ko';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

// Translation dictionary - can be expanded or moved to separate files
const translations: Record<Language, Record<string, string>> = {
  en: {
    // General
    'app.name': 'Cyrenza',
    'app.tagline': 'The AI platform for commercial real estate',
    
    // Navigation
    'nav.home': 'Home',
    'nav.features': 'Features',
    'nav.pricing': 'Pricing',
    'nav.about': 'About',
    'nav.contact': 'Contact',
    'nav.login': 'Login',
    'nav.signup': 'Sign Up',
    
    // Common
    'common.loading': 'Loading...',
    'common.error': 'Error',
    'common.success': 'Success',
    'common.save': 'Save',
    'common.cancel': 'Cancel',
    'common.delete': 'Delete',
    'common.edit': 'Edit',
    'common.close': 'Close',
    'common.back': 'Back',
    'common.next': 'Next',
    'common.submit': 'Submit',
    'common.search': 'Search',
    
    // Workspace
    'workspace.title': 'Workspace',
    'workspace.session': 'Session',
    'workspace.projects': 'Projects',
    'workspace.tasks': 'Tasks',
    'workspace.ai-employees': 'AI Employees',
    'workspace.settings': 'Settings',
  },
  es: {
    'app.name': 'Cyrenza',
    'app.tagline': 'Empleados de IA para Negocios Modernos',
    'nav.home': 'Inicio',
    'nav.features': 'Características',
    'nav.pricing': 'Precios',
    'nav.about': 'Acerca de',
    'nav.contact': 'Contacto',
    'nav.login': 'Iniciar sesión',
    'nav.signup': 'Registrarse',
    'common.loading': 'Cargando...',
    'common.error': 'Error',
    'common.success': 'Éxito',
    'common.save': 'Guardar',
    'common.cancel': 'Cancelar',
    'common.delete': 'Eliminar',
    'common.edit': 'Editar',
    'common.close': 'Cerrar',
    'common.back': 'Atrás',
    'common.next': 'Siguiente',
    'common.submit': 'Enviar',
    'common.search': 'Buscar',
  },
  fr: {
    'app.name': 'Cyrenza',
    'app.tagline': 'Employés IA pour Entreprises Modernes',
    'nav.home': 'Accueil',
    'nav.features': 'Fonctionnalités',
    'nav.pricing': 'Tarifs',
    'nav.about': 'À propos',
    'nav.contact': 'Contact',
    'nav.login': 'Connexion',
    'nav.signup': 'S\'inscrire',
    'common.loading': 'Chargement...',
    'common.error': 'Erreur',
    'common.success': 'Succès',
    'common.save': 'Enregistrer',
    'common.cancel': 'Annuler',
    'common.delete': 'Supprimer',
    'common.edit': 'Modifier',
    'common.close': 'Fermer',
    'common.back': 'Retour',
    'common.next': 'Suivant',
    'common.submit': 'Soumettre',
    'common.search': 'Rechercher',
  },
  de: {
    'app.name': 'Cyrenza',
    'app.tagline': 'KI-Mitarbeiter für Moderne Unternehmen',
    'nav.home': 'Startseite',
    'nav.features': 'Funktionen',
    'nav.pricing': 'Preise',
    'nav.about': 'Über uns',
    'nav.contact': 'Kontakt',
    'nav.login': 'Anmelden',
    'nav.signup': 'Registrieren',
    'common.loading': 'Laden...',
    'common.error': 'Fehler',
    'common.success': 'Erfolg',
    'common.save': 'Speichern',
    'common.cancel': 'Abbrechen',
    'common.delete': 'Löschen',
    'common.edit': 'Bearbeiten',
    'common.close': 'Schließen',
    'common.back': 'Zurück',
    'common.next': 'Weiter',
    'common.submit': 'Absenden',
    'common.search': 'Suchen',
  },
  pt: {
    'app.name': 'Cyrenza',
    'app.tagline': 'Funcionários de IA para Negócios Modernos',
    'nav.home': 'Início',
    'nav.features': 'Recursos',
    'nav.pricing': 'Preços',
    'nav.about': 'Sobre',
    'nav.contact': 'Contato',
    'nav.login': 'Entrar',
    'nav.signup': 'Cadastrar',
    'common.loading': 'Carregando...',
    'common.error': 'Erro',
    'common.success': 'Sucesso',
    'common.save': 'Salvar',
    'common.cancel': 'Cancelar',
    'common.delete': 'Excluir',
    'common.edit': 'Editar',
    'common.close': 'Fechar',
    'common.back': 'Voltar',
    'common.next': 'Próximo',
    'common.submit': 'Enviar',
    'common.search': 'Buscar',
  },
  zh: {
    'app.name': 'Cyrenza',
    'app.tagline': '现代企业的AI员工',
    'nav.home': '首页',
    'nav.features': '功能',
    'nav.pricing': '价格',
    'nav.about': '关于',
    'nav.contact': '联系',
    'nav.login': '登录',
    'nav.signup': '注册',
    'common.loading': '加载中...',
    'common.error': '错误',
    'common.success': '成功',
    'common.save': '保存',
    'common.cancel': '取消',
    'common.delete': '删除',
    'common.edit': '编辑',
    'common.close': '关闭',
    'common.back': '返回',
    'common.next': '下一步',
    'common.submit': '提交',
    'common.search': '搜索',
  },
  ja: {
    'app.name': 'Cyrenza',
    'app.tagline': '現代ビジネスのためのAI従業員',
    'nav.home': 'ホーム',
    'nav.features': '機能',
    'nav.pricing': '料金',
    'nav.about': '概要',
    'nav.contact': 'お問い合わせ',
    'nav.login': 'ログイン',
    'nav.signup': '登録',
    'common.loading': '読み込み中...',
    'common.error': 'エラー',
    'common.success': '成功',
    'common.save': '保存',
    'common.cancel': 'キャンセル',
    'common.delete': '削除',
    'common.edit': '編集',
    'common.close': '閉じる',
    'common.back': '戻る',
    'common.next': '次へ',
    'common.submit': '送信',
    'common.search': '検索',
  },
  ko: {
    'app.name': 'Cyrenza',
    'app.tagline': '현대 비즈니스를 위한 AI 직원',
    'nav.home': '홈',
    'nav.features': '기능',
    'nav.pricing': '가격',
    'nav.about': '소개',
    'nav.contact': '연락처',
    'nav.login': '로그인',
    'nav.signup': '가입',
    'common.loading': '로딩 중...',
    'common.error': '오류',
    'common.success': '성공',
    'common.save': '저장',
    'common.cancel': '취소',
    'common.delete': '삭제',
    'common.edit': '편집',
    'common.close': '닫기',
    'common.back': '뒤로',
    'common.next': '다음',
    'common.submit': '제출',
    'common.search': '검색',
  }
};

interface LanguageProviderProps {
  children: ReactNode;
  defaultLanguage?: Language;
}

export const LanguageProvider: React.FC<LanguageProviderProps> = ({ 
  children, 
  defaultLanguage = 'en' 
}) => {
  const [language, setLanguageState] = useState<Language>(() => {
    // Try to get language from localStorage
    const stored = localStorage.getItem('cyrenza-language');
    if (stored && ['en', 'es', 'fr', 'de', 'pt', 'zh', 'ja', 'ko'].includes(stored)) {
      return stored as Language;
    }
    
    // Try to detect browser language
    const browserLang = navigator.language.split('-')[0];
    if (['en', 'es', 'fr', 'de', 'pt', 'zh', 'ja', 'ko'].includes(browserLang)) {
      return browserLang as Language;
    }
    
    return defaultLanguage;
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('cyrenza-language', lang);
    // Update HTML lang attribute for accessibility
    document.documentElement.lang = lang;
  };

  const t = (key: string): string => {
    return translations[language][key] || key;
  };

  useEffect(() => {
    // Set initial HTML lang attribute
    document.documentElement.lang = language;
  }, [language]);

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

export default LanguageContext;
