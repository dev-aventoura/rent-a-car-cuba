export const admin_menu = [
    {
        label: 'Main',
        active: true,
        open: true,
        groups: 'all',
        submenu: [
            {
                url: '/admin',
                label: 'Dashboard',
                icon: 'mdi:home',
                active: true,
            }
        ]
    },
    {
        label: 'Database',
        active: true,
        groups: 'all',
        open: true,
        submenu: [
            {
                label: 'Clients',
                url: '/admin/database/clients',
                icon: 'mdi:users-group',
                groups: 'all',
                active: true
            }, {
                label: 'Bookings',
                url: '/admin/database/rentals',
                icon: 'mdi:car',
                groups: 'all',
                active: true
            }]
    },

    {
        label: 'Website',
        active: true,
        groups: 'all',
        open: true,
        submenu: [
            {
                label: 'CMS',
                url: '/admin/website/cms',
                icon: 'mdi:edit-box',
                groups: 'all',
                submenu: [{
                    label: 'FAQ',
                    url: '/admin/website/cms/FAQ',
                    icon: 'mdi:faq',
                    groups: 'all',
                    active: true
                },
                {
                    label: 'Info',
                    url: '/admin/website/cms/info',
                    icon: 'mdi:blog',
                    groups: 'all',
                    active: true
                },
                {
                    label: 'Team Members',
                    url: '/admin/website/cms/team',
                    icon: 'mdi:people-group',
                    groups: 'all',
                    active: true
                },
                {
                    label: 'Users Reviews',
                    url: '/admin/website/cms/reviews',
                    icon: 'mdi:comment-account',
                    groups: 'all',
                    active: true
                },
                {
                    label: 'Contacts',
                    url: '/admin/website/cms/contacts',
                    icon: 'mdi:email',
                    groups: 'all',
                    active: true
                },
                {
                    label: 'Newsletter',
                    url: '/admin/website/cms/newsletter',
                    icon: 'mdi:newspaper',
                    groups: 'all',
                    active: true
                },
                {
                    label: 'Feedback',
                    url: '/admin/website/cms/feedback',
                    icon: 'mdi:feedback',
                    groups: 'all',
                    active: true
                }],
                active: true
            },
            {
                label: 'Language',
                url: '/admin/website/language',
                icon: 'mdi:language',
                groups: 'all',
                active: true
            },
            {
                label: 'Templates',
                url: '/admin/website/templates',
                icon: 'mdi:email',
                groups: 'all',
                active: true
            },
            {
                label: 'Multimedia',
                url: '/admin/website/cms/media',
                icon: 'mdi:multimedia',
                groups: 'all',
                active: true
            },
            // {
            //     label: 'Logs',
            //     url: '/admin/website/logs',
            //     icon: 'mdi:view-list',
            //     groups: 'all',
            //     active: true
            // },

            // {
            //     label: 'Tours',
            //     url: '/admin/website/tours',
            //     icon: 'mdi:tree',
            //     groups: 'all',
            //     active: true
            // },

        ]
    }]
