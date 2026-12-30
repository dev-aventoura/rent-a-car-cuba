
const return_language = (value) => {
    if (value == 'en') return 'English';
    if (value == 'es') return 'Español';
    return 'Deutsch';
}


export const columnDefs = (country_list) => {
    // console.log(country_list);
    return [
        // { field: 'id', headerName: 'ID', maxWidth: 75, editable: false },
        { field: 'name', headerName: 'Name' },
        { field: 'content', headerName: 'Content' },
        { field: 'source', headerName: 'Source' },

        {
            field: 'language', headerName: 'Language', maxWidth: 175, cellEditor: 'agRichSelectCellEditor',
            cellEditorParams: {
                values: ['en', 'es', 'de'],
                cellRenderer: (p) => {
                    return return_language(p.value)
                }
            },
            cellRenderer: (p) => {
                return return_language(p.value)
            }
        },
        {
            field: 'country', headerName: 'Country', cellEditor: 'agRichSelectCellEditor',
            cellEditorParams: {
                values: () => {
                    let temp = [];
                    country_list.forEach(e => {
                        temp.push(e.value.toLowerCase())
                    });

                    return temp;
                },
                cellRenderer: (p) => {
                    return country_list.filter((obj) => obj.value.toLowerCase() == p.value)[0].label;
                }
            },
            cellRenderer: (p) => {
                return country_list.filter((obj) => obj.value.toLowerCase() == p.value)[0].label;
            }
        },
        { field: 'public', headerName: 'Public', maxWidth: 175 },

    ]
}
