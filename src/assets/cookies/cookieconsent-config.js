import { _ } from '$language/i18n';
import * as CookieConsent from 'vanilla-cookieconsent';
import 'vanilla-cookieconsent/dist/cookieconsent.css';

let lg;
_.subscribe((val) => {
    lg = val;
})


export const CookieReload = () => {
    CookieConsent.reset(true)
    CookieBanner();
}
export const CookieBanner = () => {
    console.log("Load Cookie Content")
    CookieConsent.run({
        guiOptions: {
            consentModal: {
                layout: "cloud",
                position: "bottom right",
                equalWeightButtons: true,
                flipButtons: false
            },
            preferencesModal: {
                layout: "box",
                position: "right",
                equalWeightButtons: true,
                flipButtons: false
            }
        },
        categories: {
            necessary: {
                readOnly: true
            },
            functionality: {},
            analytics: {}
        },
        language: {
            default: "de",
            autoDetect: "browser",
            translations: {
                de: {
                    consentModal: {
                        title: lg('global.cookie.title'),
                        description: lg('global.cookie.description'),
                        acceptAllBtn: lg('global.cookie.accept_all'),
                        acceptNecessaryBtn: lg('global.cookie.reject_all'),
                        showPreferencesBtn: lg('global.cookie.manage_preferences'),
                        footer: lg('global.cookie.footer')
                    },
                    preferencesModal: {
                        title: lg('global.cookie.consent'),
                        acceptAllBtn: lg('global.cookie.accept_all'),
                        acceptNecessaryBtn: lg('global.cookie.reject_all'),
                        savePreferencesBtn: lg('global.cookie.save_preferences'),
                        closeIconLabel: lg('global.cookie.close_modal'),
                        serviceCounterLabel: lg('global.cookie.service_counter_label'),
                        sections: [
                            {
                                title: lg('global.cookie.usage.title'),
                                description: lg('global.cookie.usage.description'),
                            },
                            {
                                title: lg('global.cookie.necesary.title'),
                                description: lg('global.cookie.necesary.description'),
                                linkedCategory: "necessary"
                            },
                            {
                                title: lg('global.cookie.forms.title'),
                                description: lg('global.cookie.forms.description'),
                                linkedCategory: "functionality"
                            },
                            {
                                title: lg('global.cookie.analytics.title'),
                                description: lg('global.cookie.analytics.description'),
                                linkedCategory: "analytics"
                            },
                            {
                                title: lg('global.cookie.more.title'),
                                description: lg('global.cookie.more.description'),
                            }
                        ]
                    }
                },
                en: {
                    consentModal: {
                        title: lg('global.cookie.title'),
                        description: lg('global.cookie.description'),
                        acceptAllBtn: lg('global.cookie.accept_all'),
                        acceptNecessaryBtn: lg('global.cookie.reject_all'),
                        showPreferencesBtn: lg('global.cookie.manage_preferences'),
                        footer: lg('global.cookie.footer')
                    },
                    preferencesModal: {
                        title: lg('global.cookie.consent'),
                        acceptAllBtn: lg('global.cookie.accept_all'),
                        acceptNecessaryBtn: lg('global.cookie.reject_all'),
                        savePreferencesBtn: lg('global.cookie.save_preferences'),
                        closeIconLabel: lg('global.cookie.close_modal'),
                        serviceCounterLabel: lg('global.cookie.service_counter_label'),
                        sections: [
                            {
                                title: lg('global.cookie.usage.title'),
                                description: lg('global.cookie.usage.description'),
                            },
                            {
                                title: lg('global.cookie.necesary.title'),
                                description: lg('global.cookie.necesary.description'),
                                linkedCategory: "necessary"
                            },
                            {
                                title: lg('global.cookie.forms.title'),
                                description: lg('global.cookie.forms.description'),
                                linkedCategory: "functionality"
                            },
                            {
                                title: lg('global.cookie.analytics.title'),
                                description: lg('global.cookie.analytics.description'),
                                linkedCategory: "analytics"
                            },
                            {
                                title: lg('global.cookie.more.title'),
                                description: lg('global.cookie.more.description'),
                            }
                        ]
                    }
                },
                es: {
                    consentModal: {
                        title: lg('global.cookie.title'),
                        description: lg('global.cookie.description'),
                        acceptAllBtn: lg('global.cookie.accept_all'),
                        acceptNecessaryBtn: lg('global.cookie.reject_all'),
                        showPreferencesBtn: lg('global.cookie.manage_preferences'),
                        footer: lg('global.cookie.footer')
                    },
                    preferencesModal: {
                        title: lg('global.cookie.consent'),
                        acceptAllBtn: lg('global.cookie.accept_all'),
                        acceptNecessaryBtn: lg('global.cookie.reject_all'),
                        savePreferencesBtn: lg('global.cookie.save_preferences'),
                        closeIconLabel: lg('global.cookie.close_modal'),
                        serviceCounterLabel: lg('global.cookie.service_counter_label'),
                        sections: [
                            {
                                title: lg('global.cookie.usage.title'),
                                description: lg('global.cookie.usage.description'),
                            },
                            {
                                title: lg('global.cookie.necesary.title'),
                                description: lg('global.cookie.necesary.description'),
                                linkedCategory: "necessary"
                            },
                            {
                                title: lg('global.cookie.forms.title'),
                                description: lg('global.cookie.forms.description'),
                                linkedCategory: "functionality"
                            },
                            {
                                title: lg('global.cookie.analytics.title'),
                                description: lg('global.cookie.analytics.description'),
                                linkedCategory: "analytics"
                            },
                            {
                                title: lg('global.cookie.more.title'),
                                description: lg('global.cookie.more.description'),
                            }
                        ]
                    }
                }
            }
        }
    });
}
