
import dayjs from "dayjs";
export let chart_1 =
// Provide your own ApexCharts options.
{
    options: {
        series: [
            {
                name: 'Revenue',
                data: [31, 40, 28, 51, 42, 109, 100],
            },
            {
                name: 'Sales',
                data: [11, 32, 45, 32, 34, 52, 41],
            },
        ],
        chart: {
            height: 350,
            type: 'area',
        },
        dataLabels: {
            enabled: false,
        },
        stroke: {
            curve: 'smooth',
        },
        xaxis: {
            type: 'datetime',
            categories: [
                dayjs().subtract(7, 'M').toISOString(),
                dayjs().subtract(6, 'M').toISOString(),
                dayjs().subtract(5, 'M').toISOString(),
                dayjs().subtract(4, 'M').toISOString(),
                dayjs().subtract(3, 'M').toISOString(),
                dayjs().subtract(2, 'M').toISOString(),
                dayjs().subtract(1, 'M').toISOString(),
            ],
        },
        tooltip: {
            x: {
                format: 'dd/MM/yy HH:mm',
            },
        },
    },
};

export let chart_2 = {
    options: {
        series: [
            {
                data: [21, 22, 10, 28, 16, 21, 13],
            },
        ],
        chart: {
            type: 'bar',
            height: '340px',
            events: {
                click: function (chart, w, e) {
                    // console.log(chart, w, e)
                },
            },
        },

        plotOptions: {
            bar: {
                columnWidth: '45%',
                // distributed: true,
            },
        },
        dataLabels: {
            enabled: false,
        },
        legend: {
            show: false,
        },
        toolbar: { show: false },
        xaxis: {
            categories: ['S', 'M', 'T', 'W', 'T', 'F', 'S'],
            labels: {
                style: {
                    fontSize: '12px',
                },
            },
        },
    },
};

