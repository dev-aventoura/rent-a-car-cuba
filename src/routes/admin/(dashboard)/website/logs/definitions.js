import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";

dayjs.extend(relativeTime);

export const columnDefs = (tab) => {
    if (tab === 'chatbot') {
        return [
            { field: 'created_at', headerName: 'Date', width: 170 },
            { field: 'question', headerName: 'User', width: 'auto' },
            { field: 'answer', headerName: 'Bot' },

        ]
    }
    else if (tab === 'action') {
        return [
            {
                field: 'created_at', headerName: 'Date', maxWidth: 200, cellRenderer: p => {
                    return dayjs(p.data.created_at).fromNow(false);
                },
                // valueGetter: p => {

                //     return dayjs(p.data.created_at).fromNow(false);
                // }
            },
            { field: 'user', headerName: 'User', maxWidth: 170 },
            { field: 'action', headerName: 'Action', maxWidth: 120 },
            { field: 'category', headerName: 'Category' },
            {
                field: 'info', headerName: 'Value', valueGetter: (e) => {
                    let val = JSON.stringify(e.data.info);
                    return val == "{}" ? 'No value' : val
                }
            },

        ]
    }
}
