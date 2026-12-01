import dayjs from "dayjs";

export const columnDefs = () => {
    return [
        { field: 'email', headerName: 'Email', editable: false },
        {
            field: 'created_at', headerName: "Created", cellDataType: 'date', valueGetter: p => {
                return dayjs(p.data.created_at).toDate();
            }
        },
        {
            field: 'name', headerName: "Name", cellRenderer: p => {
                return `<div class="flex h-full flex-col justify-center text-xs">
                ${p.data.salutation} ${p.data.name} ${p.data.surname}
                <br>
                ${p.data.age}y / ${p.data.birthdate}
                </div>`
            }
        },
        // { field: 'surname', headerName: "Surname" },
        {
            field: 'country', headerName: "Address / Nationality", cellRenderer: p => {
                return `<div class="flex h-full flex-col justify-center text-xs">
                ${p.data.address}, ${p.data.city}, ${p.data.zipcode}
                <br>
                ${p.data.nationality} / ${p.data.country}
                </div>`
            }
        },
        // { field: 'nationality', headerName: "Country" },
        // {
        //     field: 'age', headerName: "Age / Birthdate", valueFormatter: p => {
        //         return `${p.data.age} / ${p.data.birthdate}`
        //     }
        // },
        // { field: 'birthdate', headerName: "Country" },
        { field: 'phone', headerName: "Phone / Whatsapp" },
        // { field: 'title', headerName: "Country" },
        // { field: 'salutation', headerName: "Country" },
        // {
        //     field: 'address', headerName: "Country", valueFormatter: p => {
        //         return `${p.data.address}, ${p.data.zipcode}, ${p.data.city}`
        //     }
        // },
        // { field: 'zipcode', headerName: "Country" },
        // { field: 'city', headerName: "Country" },
        { field: 'passport', headerName: "Passport" },
        { field: 'flight', headerName: "Flight Number" },
        {
            field: 'message', headerName: "Message", cellEditor: 'agLargeTextCellEditor',
            cellEditorPopup: true,
        },
    ]
}
