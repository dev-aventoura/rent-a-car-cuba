
import { getProfileInfo } from '$lib';




export const columnDefs = () => {
    return [
        { field: 'id', headerName: 'ID', maxWidth: 75 },
        {
            field: 'author', headerName: 'Author', maxWidth: 100, cellRenderer: p => {

                return `<div class="flex h-full w-full items-center justify-center">
                     <img class="w-10 cursor-pointer rounded-full border-2 border-transparent duration-500 hover:border-custom-accent" title="${p.value}" alt="${p.value}" src="${getProfileInfo(p.value, true)}" />
                 </div>
                `;
            }
        },

        { field: 'title', headerName: 'Title', maxWidth: 250 },
        // {
        //     field: 'content', headerName: 'Content', width: 'auto', editable: false, cellRenderer: p => {
        //         // console.log(p)
        //         let cleanText = sanitizeHtml(p.value, {
        //             allowedTags: []
        //         });
        //         // console.log(cleanText)
        //         return cleanText;
        //     }
        // },
        { field: 'media', headerName: 'Media', width: 60 },
        { field: 'language', headerName: 'Language', width: 60 },
        { field: 'public', headerName: 'Public', headerTooltip: 'Define if the article is Public', maxWidth: 120 },
        { field: 'menu', headerName: 'Menu', headerTooltip: 'Define if the article is shown in the Menu', maxWidth: 120 },
        { field: 'frontpage', headerName: 'Front', headerTooltip: 'Define if the article is shown in the Front Page', maxWidth: 120 },

    ]
}
