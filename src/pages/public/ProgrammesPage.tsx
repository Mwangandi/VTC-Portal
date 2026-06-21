import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { vtcApi } from '../../api/vtc.api'
import { coursesApi } from '../../api/courses.api'
import type { VTC, CourseMappingRecord } from '../../types'

interface CourseTheme { icon: ReactNode; color: string }

const ElectricalIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24">
    <path fill="currentColor" d="M18 15v-2h2q.425 0 .713.288T21 14q0 .425-.288.713T20 15h-2Zm0 4v-2h2q.425 0 .713.288T21 18q0 .425-.288.713T20 19h-2Zm-4 1q-.825 0-1.413-.588T12 18h-2v-4h2q0-.825.588-1.413T14 12h2q.425 0 .713.288T17 13v6q0 .425-.288.713T16 20h-2Zm-7-3q-1.65 0-2.825-1.175T3 13q0-1.65 1.175-2.825T7 9h1.5q.625 0 1.063-.438T10 7.5q0-.625-.438-1.063T8.5 6H5q-.425 0-.713-.288T4 5q0-.425.288-.713T5 4h3.5q1.45 0 2.475 1.025T12 7.5q0 1.45-1.025 2.475T8.5 11H7q-.825 0-1.413.588T5 13q0 .825.588 1.413T7 15h2v2H7Z"/>
  </svg>
)

const PlumbingIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24">
    <path fill="currentColor" d="M19.275 9.175L15.75 5.65l-2.125 2.1l-2.125-2.1l2.825-2.85q.3-.3.675-.437t.75-.138q.4 0 .763.138t.637.437l2.125 2.125q.45.425.663.988t.212 1.137q0 .575-.212 1.125t-.663 1ZM5.5 13.775q-.45-.45-.45-1.063t.45-1.062l2.45-2.475l2.125 2.125L7.6 13.775q-.425.45-1.038.45t-1.062-.45ZM4.425 21.2q-.275-.3-.425-.662t-.15-.763q0-.4.138-.762t.437-.663L11.5 11.3L8.325 8.1q-.45-.425-.45-1.037T8.325 6q.425-.45 1.05-.45T10.45 6l3.175 3.175L15.05 7.75l2.8 2.85q.3.3.3.7t-.3.7q-.3.3-.7.3t-.7-.3l-9.2 9.2q-.3.3-.663.438t-.737.137q-.375 0-.75-.15t-.675-.425Z"/>
  </svg>
)

const MachineKnitterIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 512 512">
    <path fill="currentColor" d="m61.67 119.8l-12.69 68.3c-5.47 29.6-1.02 60.1 12.69 86.8h51.03V119.8zm68.63 0v115.6h2.9c6.2 0 11.2-5.1 11.2-11.3V119.8zm31.8 0v104.3c0 15.9-12.9 28.8-28.9 28.8h-2.9v81.7h14.9v-59.7h19.6s7.6-15.3 13.6-27.7c4.7-9.2 14.1-15.1 24.5-15.1h80.2c15 0 27.2 12.1 27.2 27.1v91.5H25.95l10.57 68.5H455.1l10.5-63.1l-21.1-236.3zm310.1 23.4c-4.9.4-8.5 4.7-8 9.5l4.3 47.4c.4 4.8 4.7 8.4 9.5 8c4.9-.4 8.4-4.8 8-9.6l-4.2-47.3c-.4-4.5-4.2-8-8.7-8zm-86.8.1c21.7 0 39.2 17.5 39.2 39.2c0 21.7-17.5 39.2-39.2 39.2c-21.7 0-39.2-17.5-39.2-39.2c0-21.7 17.5-39.2 39.2-39.2zm0 17.5c-11.9 0-21.7 9.8-21.7 21.7c0 12 9.8 21.7 21.7 21.7c11.9 0 21.7-9.7 21.7-21.7c0-11.9-9.8-21.7-21.7-21.7zm0 89.9c26.6 0 48.2 21.7 48.2 48.2c0 26.6-21.6 48.2-48.2 48.2s-48.2-21.6-48.2-48.2c0-26.5 21.6-48.2 48.2-48.2zm0 17.6c-16.9 0-30.6 13.7-30.6 30.6c0 16.9 13.7 30.5 30.6 30.5c16.9 0 30.5-13.6 30.5-30.5s-13.6-30.6-30.5-30.6zM92.71 287.8v17.6h20.09v-17.6zM36.52 438.9v26.5H454.9v-26.5z"/>
  </svg>
)

const CarpentryIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 512 512">
    <path fill="currentColor" d="M268.4 48.99L42.55 335H82.2l75.9-104.2l14.6 10.6l-68.3 93.6h27.5l28.2-30.4l-1.6 30.4h116.8L470.9 48.99h-50.6l-150 219.91l-14.8-10.2L398.6 48.99h-34.9l-47.8 66.51l-14.6-10.6l40.2-55.91zM479 69.08L289 346.8v30.7l68.9-100.8l14.8 10.2L289 409.3v32.3l190-292.3v-11.7l-22 5.8l22-33.3zM32.98 353v110h23.83l10.54-38.1L78.48 463h37.62c-2.2-5.7-3.4-11.8-3.4-18.2c0-18.6 10.4-35 25.9-46.3c15.5-11.2 36.2-17.8 58.9-17.8c22.7 0 43.4 6.6 58.9 17.8c5.6 4.1 10.6 8.9 14.6 14.2V353zm164.52 45.7c-19.2 0-36.4 5.7-48.3 14.4c-12 8.7-18.5 19.8-18.5 31.7c0 6.4 1.9 12.5 5.5 18.2h16.3c-3.3-4.7-5.4-10.1-5.4-16.1c0-11.2 7.1-20.4 16.5-26.3c9.3-6 21.3-9.2 34.4-9.2c13.1 0 25.1 3.2 34.4 9.2c9.4 5.9 16.5 15.1 16.5 26.3c0 6-2.1 11.4-5.4 16.1h15.3c3.6-5.7 5.5-11.8 5.5-18.2c0-11.9-6.5-23-18.5-31.7c-11.9-8.7-29.1-14.4-48.3-14.4zm.5 30.7c-10 0-19 2.7-24.8 6.4c-5.8 3.7-8.1 7.6-8.1 11.1s2.3 7.4 8.1 11.1c3.3 2.1 7.6 3.9 12.5 5h24.6c4.9-1.1 9.2-2.9 12.5-5c5.8-3.7 8.1-7.6 8.1-11.1s-2.3-7.4-8.1-11.1c-5.8-3.7-14.8-6.4-24.8-6.4z"/>
  </svg>
)

const WeldingIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 768 1024">
    <path fill="currentColor" d="M704 256h-64l-64 64l-192-64H192l384 128l64 64l-64 64l-384-128l-64-64l64-64H64q-26 0-45-19T0 192V64q0-27 19-45.5T64 0h640q27 0 45.5 18.5T768 64v128q0 26-18.5 45T704 256zM576 576l64 64l-64 64l-384-128l-64-64l64-64zm0 192l64 64l-64 64l-384-128l-64-64l64-64zm0 192l-64 64H384l-192-64l-64-64l64-64z"/>
  </svg>
)

const MasonryIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 15 15">
    <path fill="currentColor" d="M6.5 8a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-.5.5h-3a.5.5 0 0 1-.5-.5v-1a.5.5 0 0 1 .5-.5ZM5 6.5a.5.5 0 0 0 .5.5h3a.5.5 0 0 0 .5-.5v-1a.5.5 0 0 0-.5-.5h-3a.5.5 0 0 0-.5.5ZM8.5 11h-3a.5.5 0 0 0-.5.5v1a.5.5 0 0 0 .5.5h3a.5.5 0 0 0 .5-.5v-1a.5.5 0 0 0-.5-.5m5-9h-2a.5.5 0 0 0-.5.5v1a.5.5 0 0 0 .5.5H13v1h-2.5a.5.5 0 0 0-.5.5v1a.5.5 0 0 0 .5.5H13v4h-2.5a.5.5 0 0 0-.5.5v1a.5.5 0 0 0 .5.5h3a.5.5 0 0 0 .5-.5v-10a.5.5 0 0 0-.5-.5m-4 0h-3a.5.5 0 0 0-.5.5v1a.5.5 0 0 0 .5.5h3a.5.5 0 0 0 .5-.5v-1a.5.5 0 0 0-.5-.5m-5 0h-3a.5.5 0 0 0-.5.5v10a.5.5 0 0 0 .5.5h2a.5.5 0 0 0 .5-.5v-1a.5.5 0 0 0-.5-.5H2V7h1.5a.5.5 0 0 0 .5-.5v-1a.5.5 0 0 0-.5-.5H2V4h2.5a.5.5 0 0 0 .5-.5v-1a.5.5 0 0 0-.5-.5M8 8.5v1a.5.5 0 0 0 .5.5h3a.5.5 0 0 0 .5-.5v-1a.5.5 0 0 0-.5-.5h-3a.5.5 0 0 0-.5.5"/>
  </svg>
)

const ComputerIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 576 512">
    <path fill="currentColor" d="M348.8 32C340.7 46.1 336 62.5 336 80v16H64v224h272v64H64c-35.3 0-64-28.7-64-64V96c0-35.3 28.7-64 64-64zM336 432c0 17.5 4.7 33.9 12.8 48H120c-13.3 0-24-10.7-24-24s10.7-24 24-24zm96-400h96c26.5 0 48 21.5 48 48v352c0 26.5-21.5 48-48 48h-96c-26.5 0-48-21.5-48-48V80c0-26.5 21.5-48 48-48m24 64c-13.3 0-24 10.7-24 24s10.7 24 24 24h48c13.3 0 24-10.7 24-24s-10.7-24-24-24zm0 96c-13.3 0-24 10.7-24 24s10.7 24 24 24h48c13.3 0 24-10.7 24-24s-10.7-24-24-24zm56 144a32 32 0 1 0-64 0a32 32 0 1 0 64 0"/>
  </svg>
)

const FoodIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24">
    <path fill="currentColor" d="M18.06 23h1.66c.84 0 1.53-.65 1.63-1.47L23 5.05h-5V1h-1.97v4.05h-4.97l.3 2.34c1.71.47 3.31 1.32 4.27 2.26c1.44 1.42 2.43 2.89 2.43 5.29V23M1 22v-1h15.03v1c0 .54-.45 1-1.03 1H2c-.55 0-1-.46-1-1m15.03-7C16.03 7 1 7 1 15h15.03M1 17h15v2H1v-2Z"/>
  </svg>
)

const MechanicsIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 2000 2000">
    <path fill="currentColor" d="M1511.45 292.911a415.8 415.8 0 0 0-415.8 415.8a415.8 415.8 0 0 0 415.8 415.8a415.8 415.8 0 0 0 397.194-292.826l-298.378 79.95l-232.313-152.986l124.695-248.645l313.27-83.94A415.8 415.8 0 0 0 1511.45 292.91zm-492.602 555.194L96.6 1480.02c-28.476 84.174 63.924 222.774 158.995 227.068l902.881-618.354a415.8 415.8 0 0 1-139.626-240.63z"/>
  </svg>
)

const DressmakingIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 48 48">
    <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="4">
      <path d="M37 17V37M11 37V44H37V37M11 37H4V17C4 14 6 10.5 9 8C12 5.5 18 4 18 4H30C30 4 36 5.5 39 8C42 10.5 44 14 44 17V37H37M11 37V17"/>
      <path d="M30 4C30 7.31371 27.3137 10 24 10C20.6863 10 18 7.31371 18 4"/>
    </g>
  </svg>
)

const HairIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24">
    <path fill="currentColor" d="M18.8 6.4c-1.884-2.512-4.28-3.9-6.8-3.9c-2.52 0-4.916 1.388-6.8 3.9c-1.417 1.889-3.126 4.44-3.362 7.124c-.121 1.384.147 2.801 1.019 4.15c.861 1.332 2.268 2.531 4.315 3.58c1.259.645 2.63-.22 2.809-1.483a6.48 6.48 0 0 1-1.162-1.001c-1.013-1.105-1.82-2.723-1.82-4.77c0-3.428 1.77-5.735 3.9-6.344c.282-.08.6.132.634.424a5 5 0 0 0 4.917 4.42c.674.006.55 1.06.55 1.5c0 2.047-.806 3.665-1.82 4.77c-.362.396-.76.734-1.164 1.003c.16 1.268 1.518 2.14 2.778 1.531c2.165-1.044 3.643-2.243 4.538-3.585c.907-1.362 1.163-2.797 1.007-4.194c-.3-2.69-2.138-5.257-3.54-7.125Z"/>
  </svg>
)

const AgricultureIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 48 48">
    <g fill="currentColor">
      <path fillRule="evenodd" d="m41.94 7.457l-.987-.157l-.259-.966l1.489-.4l-.242 1.523Zm-13.22 13.83l-.851.524l-.002-.002l-.003-.005l-.01-.016l-.034-.057c-.028-.048-.07-.118-.12-.207a20.448 20.448 0 0 1-.405-.743a20.251 20.251 0 0 1-1.074-2.435c-.338-.944-.628-2.025-.673-3.071c-.044-1.042.15-2.173.926-3.06c.697-.796 2.011-1.529 3.392-2.163c1.431-.659 3.115-1.291 4.71-1.838A103.765 103.765 0 0 1 40.56 6.37l.1-.028l.035-.01l.26.967l.987.157l-.006.037l-.017.106a118.244 118.244 0 0 1-.314 1.838a141.777 141.777 0 0 1-.872 4.5c-.356 1.681-.77 3.443-1.209 4.918a20.53 20.53 0 0 1-.687 1.99c-.228.55-.498 1.084-.826 1.46c-.702.802-1.795 1.053-2.75 1.117c-.996.067-2.1-.054-3.093-.23a27.077 27.077 0 0 1-2.628-.61a28 28 0 0 1-1.056-.32l-.063-.022l-.017-.006l-.005-.001h-.002l.324-.947Zm0 0l-.851.524l.188.305l.34.117l.323-.946Zm.672-.833a26.512 26.512 0 0 0 3.121.77c.924.163 1.848.255 2.614.203c.809-.054 1.215-.252 1.378-.438c.104-.12.274-.404.484-.91a18.52 18.52 0 0 0 .617-1.793c.417-1.4.818-3.103 1.17-4.762a139.173 139.173 0 0 0 .928-4.832l-.309.09c-1.109.327-2.607.788-4.17 1.324c-1.566.537-3.179 1.144-4.524 1.763c-1.396.642-2.338 1.225-2.722 1.664c-.307.35-.465.889-.432 1.656c.032.763.251 1.63.557 2.481a18.22 18.22 0 0 0 1.288 2.784ZM10.263 9.974l-.259.966l-.988.157l-.242-1.522l1.49.4Zm9.682 12.333l.851.523l.002-.002l.002-.004l.008-.013l.029-.048a17.101 17.101 0 0 0 .432-.782c.264-.508.601-1.217.883-2.001c.278-.776.52-1.675.557-2.551c.038-.873-.124-1.847-.798-2.617c-.596-.682-1.699-1.29-2.819-1.806c-1.171-.539-2.546-1.055-3.845-1.5a84.64 84.64 0 0 0-4.873-1.502l-.082-.022l-.029-.008l-.259.966l-.988.157l.005.03l.014.087l.054.326A117.254 117.254 0 0 0 10 16.374c.29 1.368.628 2.805.986 4.01c.18.602.368 1.163.565 1.636c.187.45.416.909.704 1.237c.62.71 1.573.92 2.362.972c.832.056 1.745-.045 2.56-.188a22.227 22.227 0 0 0 3.02-.764l.051-.017l.015-.005l.005-.002l-.323-.946Zm0 0l.851.523l-.188.306l-.34.117l-.323-.946Zm-.673-.834a14.648 14.648 0 0 0 .997-2.168c.245-.683.417-1.368.442-1.962c.026-.598-.1-.98-.305-1.215c-.283-.322-1.013-.782-2.15-1.305c-1.084-.499-2.388-.99-3.658-1.425a82.335 82.335 0 0 0-3.342-1.062l.004.025c.17.96.412 2.256.697 3.599c.285 1.346.61 2.723.946 3.854c.169.566.335 1.055.495 1.439c.17.407.298.614.362.688c.082.093.347.25.991.293c.601.04 1.335-.032 2.079-.163a20.227 20.227 0 0 0 2.442-.599Zm-2.19 9.534c-.254.014-.378.05-.41.064c-.453.205-1.829.685-3.017 1.09c-.61.209-1.195.405-1.627.55l-.028.01v5.403c.176-.008.365-.015.558-.022c.828-.03 1.813-.06 2.24-.042c1.792.071 3.138.495 4.384.888l.027.009c1.168.368 2.25.706 3.667.813c.4.03.789.069 1.152.105h.005c1.394.14 2.312.21 3.023-.048c.553-.201 2.578-1.14 4.62-2.167c1.01-.508 2-1.025 2.787-1.468c.395-.222.73-.42.987-.586c.128-.083.23-.153.308-.21a2.02 2.02 0 0 0 .09-.07l.028-.024c.1-.101.206-.453.034-.784a.73.73 0 0 0-.377-.34c-.2-.087-.54-.154-1.08-.065c-1.218.2-2.673.786-4.126 1.377l-.02.009c-.714.29-1.43.581-2.065.793c-.61.203-1.287.385-1.877.35c-.81-.05-2.231-.26-3.403-.45a135.195 135.195 0 0 1-2.018-.342l-.13-.023l-.046-.009l.19-1.984l4.57.055h.01a1.01 1.01 0 0 0 .158-.03c.158-.04.429-.139.77-.38c.105-.075.243-.213.372-.398a2.15 2.15 0 0 0 .136-.226a10.896 10.896 0 0 1-1.656-.234a12.971 12.971 0 0 1-.883-.225l-.034-.01l-5.597-1.246l-.053-.009a10.592 10.592 0 0 0-.899-.11a5.965 5.965 0 0 0-.77-.014ZM19 30.16l.181-.983l.018.003l5.718 1.272l.042.013l.008.003l.038.011l.158.045c.139.038.339.09.577.142c.486.105 1.094.202 1.656.202c.563 0 1.175.21 1.505.808c.282.512.212 1.066.113 1.432a3.582 3.582 0 0 1-.407.918c.304-.12.627-.25.966-.388l.062-.026c1.378-.56 3.03-1.232 4.493-1.473c1.7-.278 2.975.332 3.558 1.46c.514.995.4 2.307-.385 3.105c-.197.2-.49.403-.77.584a22.73 22.73 0 0 1-1.088.647c-.825.464-1.846.997-2.87 1.512c-2.022 1.017-4.152 2.012-4.836 2.26c-1.186.43-2.558.293-3.777.171l-.127-.013a45.694 45.694 0 0 0-1.108-.1c-1.66-.126-2.932-.527-4.094-.893l-.025-.008c-1.25-.394-2.376-.745-3.888-.806c-.332-.013-1.226.011-2.088.043a171.96 171.96 0 0 0-1.456.059l-.129.006l-1.046.048v-8.936l.877-.291a281.134 281.134 0 0 0 2.132-.718c1.244-.425 2.498-.866 2.84-1.02c.367-.166.784-.22 1.118-.24c.355-.02.72-.005 1.039.019a12.551 12.551 0 0 1 1.146.143l.021.004h.006l.002.001h.002L19 30.16Z" clipRule="evenodd"/>
      <path fillRule="evenodd" d="M35.15 13.24a1 1 0 0 1 .11 1.41c-2.981 3.478-6.692 8.575-8.33 12.718a1 1 0 1 1-1.86-.736c1.763-4.459 5.651-9.76 8.67-13.283a1 1 0 0 1 1.41-.108Zm-19.77 3.208a1 1 0 0 0-.165 1.405c2.242 2.845 4.69 6.486 5.852 9.506a1 1 0 0 0 1.866-.718c-1.271-3.304-3.868-7.135-6.148-10.026a1 1 0 0 0-1.404-.167Z" clipRule="evenodd"/>
      <path d="M6 29h6v13H6V29Z"/>
    </g>
  </svg>
)

const BusinessIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24">
    <path fill="currentColor" d="M22.505 15.503v7.002h-1v1H3.5v-1h-1v-7.002h7.002v2h6.001v-2z"/>
    <path fill="currentColor" d="M14.503 15.503h-4v1h4zm0-2h-4v1h4z"/>
    <path fill="currentColor" d="M22.505 5.5v-1h-6.002v-2h-1v-1H9.502v1h-1v2H2.5v1h-1v8.003h1v1h7.002v-2h6.001v2h7.002v-1h1V5.5zm-12.003-2h4.001v1h-4.001z"/>
  </svg>
)

const HealthIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 2048 2048">
    <path fill="currentColor" d="M347 1024h-39l716 716l588-588h181l-769 769l-865-864q-35-35-62-75t-47-86h243l283-282l448 447l320-319l155 154h355q32-51 49-108t17-117q0-87-32-162t-89-130t-132-87t-163-32q-84 0-149 26t-120 70t-105 97t-106 111q-54-54-105-109t-106-99t-121-72t-148-28q-86 0-161 32t-132 89t-89 132t-33 162q0 47 11 97H9q-5-24-6-48t-2-48q0-113 42-212t116-173t173-116t212-43q83 0 148 19t120 52t106 81t106 103q55-56 105-103t106-80t121-53t148-19q112 0 211 42t172 116t116 172t43 211q0 97-34 188t-97 167h-470l-101-102l-320 321l-448-449l-229 230z"/>
  </svg>
)

const ArtIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 50 50">
    <path fill="currentColor" d="M21.211 6C8.579 6 1 16.133 1 21.2s2.526 8.867 7.579 8.867s7.58 1.266 7.58 5.066c0 5.066 3.789 8.866 8.842 8.866c16.422 0 24-8.866 24-17.732C49 11.067 36.366 6 21.211 6zm-3.158 5.067a3.162 3.162 0 0 1 3.158 3.166c0 1.75-1.414 3.167-3.158 3.167s-3.158-1.418-3.158-3.167a3.162 3.162 0 0 1 3.158-3.166zm10.104 0a3.162 3.162 0 0 1 3.158 3.166a3.162 3.162 0 0 1-3.158 3.167A3.162 3.162 0 0 1 25 14.233a3.162 3.162 0 0 1 3.157-3.166zm10.106 5.066a3.162 3.162 0 0 1 3.159 3.167a3.161 3.161 0 0 1-3.159 3.166a3.16 3.16 0 0 1-3.157-3.166a3.161 3.161 0 0 1 3.157-3.167zM9.211 18.667a3.16 3.16 0 0 1 3.157 3.165c0 1.75-1.414 3.167-3.157 3.167s-3.158-1.418-3.158-3.167a3.162 3.162 0 0 1 3.158-3.165zM25 31.333c2.093 0 3.789 1.7 3.789 3.801c0 2.098-1.696 3.799-3.789 3.799s-3.789-1.701-3.789-3.799A3.794 3.794 0 0 1 25 31.333z"/>
  </svg>
)

function getCourseTheme(courseName: string): CourseTheme {
  const n = courseName.toLowerCase()
  if (/electrical|electric|wiring|power/.test(n))              return { icon: <ElectricalIcon />,   color: '#854d0e' }
  if (/plumb/.test(n))                                          return { icon: <PlumbingIcon />,     color: '#1e40af' }
  if (/carpent|woodwork|furniture|joinery/.test(n))             return { icon: <CarpentryIcon />,         color: '#92400e' }
  if (/machine.?knit|knitter|knitting/.test(n))                  return { icon: <MachineKnitterIcon />,    color: '#be185d' }
  if (/weld|metal|fabricat|blacksmith/.test(n))                 return { icon: <WeldingIcon />,      color: '#334155' }
  if (/mason|bricklay|construct|build|civil/.test(n))           return { icon: <MasonryIcon />,      color: '#9d174d' }
  if (/computer|ict|informat|technolog|software|data/.test(n))  return { icon: <ComputerIcon />,     color: '#5b21b6' }
  if (/agri|farm|crop|animal|livestock|horticultur/.test(n))    return { icon: <AgricultureIcon />,  color: '#14532d' }
  if (/food|cater|hospit|cook|bak|nutrition/.test(n))           return { icon: <FoodIcon />,         color: '#9a3412' }
  if (/dress|tailor|fashion|cloth|sewin|garment/.test(n))       return { icon: <DressmakingIcon />,  color: '#86198f' }
  if (/motor|vehicl|mechan|auto|engine/.test(n))                return { icon: <MechanicsIcon />,    color: '#0c4a6e' }
  if (/hair|beauty|cosmet|salon|barbering/.test(n))             return { icon: <HairIcon />,         color: '#7e22ce' }
  if (/leather|cobbl|shoe|footwear/.test(n))                    return { icon: '👞',                 color: '#991b1b' }
  if (/paint|decor|artisan/.test(n))                            return { icon: '🖌️',                 color: '#be123c' }
  if (/refrigerat|cooling|air.?con/.test(n))                    return { icon: '❄️',                 color: '#164e63' }
  if (/telecom|network|communic/.test(n))                       return { icon: '📡',                 color: '#3730a3' }
  if (/health|nurs|medical|pharma/.test(n))                     return { icon: <HealthIcon />,       color: '#166534' }
  if (/business|account|commerce|bookkeep|finance/.test(n))     return { icon: <BusinessIcon />,     color: '#374151' }
  if (/art|design|craft|ceramic/.test(n))                       return { icon: <ArtIcon />,          color: '#c2410c' }
  if (/photog|film|media/.test(n))                              return { icon: '📷',                 color: '#1e293b' }
  if (/security|guard/.test(n))                                 return { icon: '🛡️',                 color: '#1e3a5f' }
  if (/tourism|hotel|hospitality/.test(n))                      return { icon: '🏨',                 color: '#713f12' }
  return { icon: '📚', color: '#475569' }
}

export function ProgrammesPage() {
  const [vtcs, setVtcs]         = useState<VTC[]>([])
  const [courses, setCourses]   = useState<CourseMappingRecord[]>([])
  const [selected, setSelected] = useState<string>('')
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState('')

  useEffect(() => {
    Promise.all([vtcApi.list(), coursesApi.listMappings()])
      .then(([v, c]) => { setVtcs(v); setCourses(c) })
      .catch(() => setError('Failed to load programmes. Please try again later.'))
      .finally(() => setLoading(false))
  }, [])

  // Build an ordered list of VTC names to display (filtered or all)
  const visibleVtcs = selected
    ? vtcs.filter((v) => v.name === selected)
    : vtcs

  // Courses for a given VTC
  const coursesFor = (vtcName: string) =>
    courses.filter((c) => c.vtc_center === vtcName)

  return (
    <>
      <section className="page-hero page-hero--programmes">
        <div className="page-hero__content">
          <p className="hero__eyebrow">Explore Our Offerings</p>
          <h1 className="page-hero__heading">Programmes &amp; Courses</h1>
          <p className="page-hero__sub">
            Browse the vocational programmes available across all our training centres.
          </p>
        </div>
      </section>

      <section className="home-section">
        <div className="home-section__inner">
          {loading && <p className="text-muted">Loading programmes…</p>}
          {error   && <p style={{ color: 'var(--danger)' }}>{error}</p>}

          {!loading && !error && (
            <>
              {/* Filter */}
              <div className="page-filter-bar">
                <select
                  className="form-control page-filter-bar__select"
                  value={selected}
                  onChange={(e) => setSelected(e.target.value)}
                >
                  <option value="">All VTCs</option>
                  {vtcs.map((v) => (
                    <option key={v.name} value={v.name}>{v.name}</option>
                  ))}
                </select>
              </div>

              {visibleVtcs.length === 0 && (
                <p className="text-muted">No programmes found.</p>
              )}

              {/* One section per VTC */}
              {visibleVtcs.map((v) => {
                const list = coursesFor(v.name)
                if (list.length === 0) return null
                return (
                  <div key={v.name} className="prog-group">
                    <div className="prog-group__header">
                      <h2 className="prog-group__name">{v.name}</h2>
                      {v.sub_county && (
                        <span className="prog-group__location">
                          {v.sub_county}{v.ward ? `, ${v.ward}` : ''}
                        </span>
                      )}
                      <span className="prog-group__count">{list.length} programme{list.length !== 1 ? 's' : ''}</span>
                    </div>
                    <div className="programmes-grid">
                      {list.map((c, i) => {
                        const theme = getCourseTheme(c.vtc_course)
                        return (
                          <div key={i} className="programme-card">
                            <div
                              className="programme-card__icon"
                              style={{ color: theme.color }}
                            >
                              {theme.icon}
                            </div>
                            <h3 className="programme-card__title">{c.vtc_course}</h3>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </>
          )}
        </div>
      </section>
    </>
  )
}
