// import { Component } from '@angular/core';

// @Component({
//   selector: 'app-home',
//   standalone: false,
//   templateUrl: './home.html',
//   styleUrl: './home.scss',
// })
// export class Home {

// }

import { Component, AfterViewInit } from '@angular/core';
import Chart from 'chart.js/auto';

@Component({
  selector: 'app-home',
  standalone: false,
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home implements AfterViewInit {

  chart: any;

  ngAfterViewInit(): void {
    this.loadChart();
  }

  loadChart() {

    const chartExist = Chart.getChart('issueTrendChart');

    if (chartExist) {
      chartExist.destroy();
    }

    this.chart = new Chart('issueTrendChart', {

      type: 'line',

      data: {

        labels: ['2021', '2022', '2023', '2024', '2025'],

        datasets: [

          {
            label: 'Mobile',
            data: [12, 14, 15, 18, 24],
            borderColor: '#4e73ff',
            backgroundColor: '#4e73ff',
            tension: 0.4,
            pointRadius: 4,
            pointHoverRadius: 5,
          },

          {
            label: 'Desktop',
            data: [10, 12, 16, 17, 20],
            borderColor: '#b28dff',
            backgroundColor: '#b28dff',
            tension: 0.4,
            pointRadius: 4,
            pointHoverRadius: 5,
          },

          {
            label: 'Tablet',
            data: [8, 9, 13, 15, 16],
            borderColor: '#f2a74b',
            backgroundColor: '#f2a74b',
            tension: 0.4,
            pointRadius: 4,
            pointHoverRadius: 5,
          }

        ]

      },

      options: {

        responsive: true,
        maintainAspectRatio: false,

        plugins: {

          legend: {

            position: 'top',

            labels: {
              usePointStyle: true,
              boxWidth: 8,
              boxHeight: 8,
              padding: 20,
              font: {
                size: 11
              }
            }

          }

        },

        scales: {

          x: {

            grid: {
              display: false
            },

            ticks: {
              color: '#ff7aa8',
              font: {
                size: 11
              }
            }

          },

          y: {

            beginAtZero: true,

            ticks: {
              stepSize: 5,
              color: '#ff7aa8',
              font: {
                size: 11
              }
            },

            grid: {
              color: '#ffd6e2'
            }

          }

        }

      }

    });

  }

}