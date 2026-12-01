
export const columnDefs = () => {
    return [
        // { field: 'id', headerName: 'ID', maxWidth: 75, editable: false },
        { field: 'section', headerName: 'Section', width: 60 },
        { field: 'language', headerName: 'Language', width: 60 },
        { field: 'title', headerName: 'Title', width: 'auto' },
        { field: 'content', headerName: 'Content', width: 'auto', cellEditor: 'agLargeTextCellEditor' },
        { field: 'active', headerName: 'Active', maxWidth: 120 },

    ]
}
