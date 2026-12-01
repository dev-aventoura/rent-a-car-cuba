
export const columnDefs = () => {
    return [
        // { field: 'id', headerName: 'ID', maxWidth: 75, editable: false },
        { field: 'created_at', headerName: 'Created', maxWidth: 300 },
        { field: 'name', headerName: 'Name' },
        { field: 'email', headerName: 'Email' },
        { field: 'phone', headerName: 'Phone / Whatsapp' },
        { field: 'comments', headerName: 'Comments' },
    ]
}
