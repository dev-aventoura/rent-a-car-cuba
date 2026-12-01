import dayjs from "dayjs";

export const columnDefs = () => {
    return [
        // { field: '', headerName: 'Info', cellRenderer: "agGroupCellRenderer", maxWidth: 115 },
        {
            field: 'client', width: 'auto', headerName: 'Client / Ref',
            cellRenderer: p => {
                return `<div class="flex h-full flex-col justify-center text-xs"> ${p.data.client} <br> ${p.data.ref} </div>`
            }
        },

        {
            field: 'created_at', headerName: "Reservation Date", cellDataType: 'date', valueGetter: p => {

                return dayjs(p.data.created_at).toDate();
            }
        },
        {
            field: 'vendor', headerName: "Code / Agency / Car", cellRenderer: p => {
                return `<div class="flex h-full flex-col justify-center text-xs"> ${p.data.code} <br> ${p.data.vendor} / ${p.data.car_type}</div>`
            }
        },
        // { field: 'surname', headerName: "Surname" },
        {
            field: 'date', minWidth: 300, headerName: "Pickup", cellRenderer: p => {
                return `<div class="flex h-full flex-col justify-center text-xs">
                ${p.data.start_date}, ${p.data.start_hour}
                <br>
                ${p.data.trip_loc_departure.Name}
                </div>`
            }
        },
        {
            field: 'date', minWidth: 300, headerName: "Drop-off", cellRenderer: p => {
                return `<div class="flex h-full flex-col justify-center text-xs">
                ${p.data.end_date}, ${p.data.end_hour}<br>
                ${p.data.trip_loc_return.Name}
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
        // {
        //     field: 'price', headerName: "Price", valueGetter: p => {
        //         let length = p.data.trip_length;
        //         let price = p.data.data.rates.value;

        //         return length * price;
        //     }, cellRenderer: p => {
        //         return `${p.data.data.rates.symbol}${p.value}`
        //     }
        // },
        {
            field: 'trip_length', headerName: "Length", cellRenderer: p => {
                return `<div class="flex h-full flex-col justify-center text-xs">
            ${p.data.trip_length} days
            </div>`
            }
        },
        // {
        //     field: 'actions', headerName: "Actions", cellRenderer: p => {
        //         return `<div class="flex h-full flex-col justify-center text-xs">
        //     <button class="border">tourPlan</button>
        //     </div>`
        //     }
        // },

        // {
        //     field: 'extras', editable: true, headerName: "Extras", cellEditor: 'agLargeTextCellEditor', valueGetter: p => {
        //         return JSON.stringify(p.data.extras)
        //     }
        // },
        // {
        //     field: 'data', editable: true, headerName: "Data", cellEditor: 'agLargeTextCellEditor', valueGetter: p => {
        //         return JSON.stringify(p.data.data)
        //     }
        // },
    ]
}
