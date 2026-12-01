
import sanitizeHtml from 'sanitize-html';

export const columnDefs = () => {
    return [
        // { field: 'id', headerName: 'ID', maxWidth: 75, editable: false },

        { field: 'code', headerName: 'Code', maxWidth: 250 },
        { field: 'title', headerName: 'Title', maxWidth: 250 },
        {
            field: 'content', headerName: 'Content', width: 'auto', editable: false, cellRenderer: p => {
                // console.log(p)
                let cleanText = sanitizeHtml(p.value, {
                    allowedTags: []
                });
                // console.log(cleanText)
                return cleanText;
            }
        },
        { field: 'author', headerName: 'author', width: 60 },

    ]
}
