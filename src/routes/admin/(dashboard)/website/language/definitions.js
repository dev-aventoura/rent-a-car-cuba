const cellEditor = (params) => {
    if (!params.value) return null;
    if (params.value.length <= 50) return null;
    return { params: { maxLength: 1024 }, component: 'agLargeTextCellEditor' };
}

export const columnDefs = () => {
    return [
        { field: 'code', headerName: 'Code' },
        {
            field: 'en', headerName: "English (default)", cellEditorPopup: false, cellEditorSelector: params => { return cellEditor(params) }
        },
        { field: 'es', headerName: "Spanish", cellEditorSelector: params => { return cellEditor(params) } },
        { field: 'de', headerName: "Deutsch", cellEditorSelector: params => { return cellEditor(params) } },
    ]
}
