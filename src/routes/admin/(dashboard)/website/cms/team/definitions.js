
export const columnDefs = (cloud) => {
    // console.log(cloud)
    return [
        // { field: 'id', headerName: 'ID', maxWidth: 75, editable: false },
        { field: 'name', headerName: 'Name', rowDrag: false },
        { field: 'position', headerName: 'Position' },
        {
            field: 'office', headerName: 'Office', maxWidth: 150, rowGroup: true, cellEditor: 'agSelectCellEditor',
            cellEditorParams: {
                values: ['freiburg', 'havana'],
            },
            cellRenderer: p => {
                if (!p.value) return null;
                return `<span class="capitalize">${p.value}</span>`;
            }
        },
        {
            field: 'media', headerName: 'Media', maxWidth: 150, cellRenderer: (p) => {
                if (!p.value) return null;
                return `<div class='flex h-full w-full items-center justify-center'><img class='cursor-pointer rounded-full border-2 border-custom-accent duration-300 hover:scale-105 hover:border-custom-accent-light' width='45px' src='${cloud}/object/public/static/media/upload/_team/${p.value}'></div>`
            }
        },
    ]
}
