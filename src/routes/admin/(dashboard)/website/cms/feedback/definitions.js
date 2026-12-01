
export const columnDefs = () => {
    return [
        // { field: 'id', headerName: 'ID', maxWidth: 75, editable: false },
        { field: 'created_at', headerName: 'Created', maxWidth: 300 },
        { field: 'location', headerName: 'Location', maxWidth: 250 },
        { field: 'message', headerName: 'Message' },
        { field: 'rating', headerName: 'Rating', maxWidth: 120 },
    ]
}
