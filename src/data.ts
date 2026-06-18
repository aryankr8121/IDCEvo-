import { TelemetryReport } from "./types";

export const initialTelemetryReport: TelemetryReport = {
  report_date: "2026-05-15",
  ecu: "IDCE",
  filter_types: ["ANR", "JAVA_CRASH", "TOMBSTONE"],
  similarity_threshold: 0.95,
  sw_version: "idcevo-pu2607_26w18.4-1",
  sw_data: {
    total_occurrences: 1103,
    summary: {
      ANR: {
        total_occurrences: 378,
        unique_crashes: 138,
        unique_apps: 25
      },
      JAVA_CRASH: {
        total_occurrences: 485,
        unique_crashes: 170,
        unique_apps: 39
      },
      TOMBSTONE: {
        total_occurrences: 240,
        unique_crashes: 37,
        unique_apps: 7
      }
    },
    data: {
      ANR: {
        "com.bmwgroup.idnext.vehiclemediacontrol.service": {
          total_occurrences: 102,
          unique_crashes: 2,
          similarity_groups: 1,
          info: {
            ". Reason: executing service com.bmwgroup.idnext.vehiclemediacontrol.service/.BMWVehicleMediaControlService.": {
              similarity_group_size: 1,
              total_occurrences: 102,
              details: [
                {
                  crashid: "ANR:fc13ce2a58606632c6534b72d51010cd463bb1b9",
                  foreground: "No",
                  app_version: "v1 (14)",
                  vins: "5UX63JF03V9103929, WBA21HZ040CW30641, WBA61HZ02SCV11345, WBY61HY090CX16578, WBY71HY000CV46941",
                  pin_hash: "56f98ca027a7ac2ef7f9",
                  occurrences: 51,
                  ticket_id: "IDCEVODEV-920470",
                  ticket_title: "[idcevo-pu2607_26w10.7-1] ANR crash due to com.bmwgroup.idnext.vehiclemediacontrol.service ANR:fc13ce2a58606632c6534b72d51010cd463bb1b9",
                  ticket_status: "In Test",
                  ticket_domain: "Entertainment"
                },
                {
                  crashid: "ANR:d2b1d87164aac847bdcf70bb867b0bb5f7f75cef",
                  foreground: "No",
                  app_version: "1.0",
                  vins: "5UX63JF03V9103929, WBA21HZ040CW30641, WBA61HZ02SCV11345, WBY61HY090CX16578, WBY71HY000CV46941",
                  pin_hash: "a1392831d9cdd6cfbaba",
                  occurrences: 51
                }
              ],
              CSV_search: [
                [
                  "406614,6404647,idcevo-pu2607_26w18.4-1,2026-05-11 12:16:50.591000,1121403,stability_crash,recoveryd_hal_crashReportService[822]:Crash (ANR) detected. Filename: /mnt/dropbox/system_app_anr@1778501810356.txt. Process: com.bmwgroup.idnext.vehiclemediacontrol.service (PID: 13495). Exception: . Reason: executing service com.bmwgroup.idnext.vehiclemediacontrol.service/.BMWVehicleMediaControlService. Crash ID: ANR:fc13ce2a58606632c6534b72d51010cd463bb1b9|ver=v1 (14);vis=0. Foreground: No. Version: v1 (14).,FAHREN,\\\\europe.bmw.corp\\BRIAN\\DE-MUC\\EP_3_EP-MTC\\G065\\9103929\\20260512_0817\\,5UX63JF03V9103929,USA,G065-26-07-425,G65",
                  "406613,6404647,idcevo-pu2607_26w18.4-1,2026-05-11 12:16:50.053000,1116058,stability_crash,ActivityManager[1452]:ANR in com.bmwgroup.idnext.vehiclemediacontrol.service\\nPID: 13495\\nReason: executing service com.bmwgroup.idnext.vehiclemediacontrol.service/.BMWVehicleMediaControlService\\nErrorId: 9010cb4c-928d-4973-b118-4e8a43f22eb8\\nFrozen: false\\nLoad: 0.0 / 0.0 / 0.0\\n----- Output from /proc/pressure/memory -----\\nsome avg10=0.68 avg60=2.03 avg300=0.72 total=2675165\\nfull avg10=0.43 avg60=1.12 avg300=0.39 total=1452433\\n----- End output from /proc/pressure/memory -----\\n----- Output from /proc/pressure/cpu -----\\nsome avg10=61.72 avg60=54.51 avg300=19.45 total=68551234\\nfull avg10=0.00 avg60=0.00 avg300=0.00 total=0\\n----- End output from /proc/pressure/cpu -----\\n----- Output from /proc/pressure/io -----\\nsome avg10=0.05 avg60=1.10 avg300=0.64 total=2900275\\nfull avg10=0.00 avg60=0.19 avg300=0.12 total=821863\\n----- End output from /proc/pressure/io -----\\n\\nCPU usage from 67751ms to -11ms ago (2026-05-11 14:04:54.761 to 2026-05-11 14:16:50.212) with 9% awake:\\n  88% 1452/system_server: 68% user + 20% kernel / fault,FAHREN,\\\\europe.bmw.corp\\BRIAN\\DE-MUC\\EP_3_EP-MTC\\G065\\9103929\\20260512_0817\\,5UX63JF03V9103929,USA,G065-26-07-425,G65",
                  "406615,6404647,idcevo-pu2607_26w18.4-1,2026-05-11 12:16:54.941000,1164883,stability_crash,recoveryd_hal_crashReportService[822]:Crash (ANR) detected. Filename: /data/anr/anr_2026-05-11-14-16-50-212. Process: com.bmwgroup.idnext.vehiclemediacontrol.service (PID: 13495). Exception: . Reason: executing service com.bmwgroup.idnext.vehiclemediacontrol.service/.BMWVehicleMediaControlService. Crash ID: ANR:d2b1d87164aac847bdcf70bb867b0bb5f7f75cef|ver=1.0;vis=0. Foreground: No. Version: 1.0.,FAHREN,\\\\europe.bmw.corp\\BRIAN\\DE-MUC\\EP_3_EP-MTC\\G065\\9103929\\20260512_0817\\,5UX63JF03V9103929,USA,G065-26-07-425,G65"
                ]
              ]
            }
          }
        },
        "com.bmwgroup.idnext.launcher": {
          total_occurrences: 75,
          unique_crashes: 17,
          similarity_groups: 2,
          info: {
            ". Reason: executing service com.bmwgroup.idnext.launcher/.goodbye.LauncherGoodbyeScreenService.": {
              similarity_group_size: 1,
              total_occurrences: 71,
              details: [
                {
                  crashid: "ANR:2b434d0363245c8876c0c151a624eb8707adac73",
                  foreground: "No",
                  app_version: "1.0",
                  vins: "WBA21HZ040CW30641, WBA41HZ000CW30516, WBA51HZ0X0CV46904, WBA61HZ02SCV11345, WBA63HZ04VCV46905, WBA71HZ060CW53294, WBA81HV0109072874, WBA81HV0409037715, WBA81HZ020CW53295, WBY61HY090CX16578, WBY71HY040CV12646, WBY71HY040CV46960, WBY81HY040CW30538, WBY81HY070CW30534, WBY81HY070CX37776",
                  pin_hash: "ff6e079e1557b238ab09",
                  occurrences: 19,
                  ticket_id: "IDCEVODEV-949405",
                  ticket_title: "[ACM_CDE_PU2607] : ANR in com.bmwgroup.idnext.launcher observed",
                  ticket_status: "Closed",
                  ticket_domain: "Core UI"
                },
                {
                  crashid: "ANR:90b48e1fb99ad5f7f67964d8959aa5cb33654fd2",
                  foreground: "No",
                  app_version: "1.0",
                  vins: "WBA21HZ040CW30641, WBA51HZ0X0CV46904, WBA61HZ02SCV11345, WBA63HZ04VCV46905, WBA71HZ060CW53294, WBA81HV0109072874, WBA81HV0409037715, WBA81HZ020CW53295, WBY61HY090CX16578, WBY71HY040CV12646, WBY71HY040CV46960, WBY81HY040CW30538, WBY81HY070CW30534, WBY81HY070CX37776",
                  pin_hash: "26843ec82be84a0d8dfe",
                  occurrences: 18,
                  ticket_id: "IDCEVODEV-1016192",
                  ticket_title: "[cde-pu2607_26w15.3-1] ANR crash due to com.bmwgroup.idnext.launcher",
                  ticket_status: "New",
                  ticket_domain: "Performance"
                },
                {
                  crashid: "ANR:85988e36e732a8122190fd4f786057df4c9ac183",
                  foreground: "Yes",
                  app_version: "v7449",
                  vins: "5UX63JF05V9037691, WBA21HZ040CW30641, WBA81HV0109103928, WBA81HZ090CW11559, WBY61HY060CV08626, WBY71HY000CV46941, WBY71HY030CX23000, WBY71HY040CX37777, WBY81HY040CW30538",
                  pin_hash: "2c2441a6036f095641ef",
                  occurrences: 13,
                  ticket_id: "IDCEVODEV-974583",
                  ticket_title: "[IDCEVO-25]ANR in com.bmwgroup.idnext.launcher",
                  ticket_status: "In Progress",
                  ticket_domain: "Core UI"
                },
                {
                  crashid: "ANR:9a6eac8c72777ace931550b8b871ea1e87e8aee2",
                  foreground: "No",
                  app_version: "1.0",
                  vins: "WBA81HV0109072907, WBA81HV0109103928, WBA81HZ090CW11559, WBY61HY060CV08626, WBY71HY030CX23000, WBY71HY040CX37777",
                  pin_hash: "18d4d436419a705f2d78",
                  occurrences: 8
                },
                {
                  crashid: "ANR:47988afd45ef68ef63fc4380e47f8cdb3c26ccc6",
                  foreground: "No",
                  app_version: "1.0",
                  vins: "5UX63JF05V9037691, WBY71HY000CV46941",
                  pin_hash: "ccfd8dd41f19e27dba46",
                  occurrences: 2
                },
                {
                  crashid: "ANR:7b1c37c024ee8ca16c3993ec4fd08a8fb9f2ed52",
                  foreground: "No",
                  app_version: "1.0",
                  vins: "WBA81HV0109103928, WBY81HY040CW30538",
                  pin_hash: "e65dd5903c6c7cb8002d",
                  occurrences: 2
                },
                {
                  crashid: "ANR:d0de23626842dd2094ecc4d665e57d591f00d8cd",
                  foreground: "No",
                  app_version: "1.0",
                  vins: "WBA81HZ010CW53336",
                  pin_hash: "fe7134bb09582a07ad0c",
                  occurrences: 1
                },
                {
                  crashid: "ANR:986a8f84bca6d33a82e9f2f84a9c4648d24e8e2b",
                  foreground: "No",
                  app_version: "1.0",
                  vins: "WBA21HZ040CW30641",
                  pin_hash: "084852faa6c0752ddbdd",
                  occurrences: 1
                },
                {
                  crashid: "ANR:5659163920dfc1d39ff09c946fca6aba9643c317",
                  foreground: "No",
                  app_version: "1.0",
                  vins: "5UX63JF07V9072863",
                  pin_hash: "f5625b2bdf1ae844cf06",
                  occurrences: 1
                },
                {
                  crashid: "ANR:67748f78168cfe8d692e179439e8f273a108f1bb",
                  foreground: "No",
                  app_version: "1.0",
                  vins: "WBA81HV0109072874",
                  pin_hash: "9bebffe49846b621e9da",
                  occurrences: 1
                },
                {
                  crashid: "ANR:493a2bd2139fe805763fe4c1ddd47b6115f9609a",
                  foreground: "Yes",
                  app_version: "v7449",
                  vins: "WBA81HV0109072874",
                  pin_hash: "0261c65751f8e0b8afb1",
                  occurrences: 1
                },
                {
                  crashid: "ANR:b30bc211dbb8b63a76e9c9b9ee69d48b3abbb129",
                  foreground: "No",
                  app_version: "v1.1",
                  vins: "5UX63JF07V9072863",
                  pin_hash: "56ec6cc0f216f7ed8d3a",
                  occurrences: 1
                },
                {
                  crashid: "ANR:cdcd687c8bd3e0408bcffb7460af43a0704a7287",
                  foreground: "Yes",
                  app_version: "1.0",
                  vins: "WBA81HZ010CW53336",
                  pin_hash: "15e73f99e75ed6c0a2e6",
                  occurrences: 1
                },
                {
                  crashid: "ANR:dfccb254fac6a7fdc5709e5487587cfeb5f1ebe4",
                  foreground: "No",
                  app_version: "1.0",
                  vins: "WBY81HY040CW30538",
                  pin_hash: "8a652aadb8e78a25fd9b",
                  occurrences: 1
                }
              ],
              CSV_search: [
                [
                  "3451058,6399403,idcevo-pu2607_26w18.4-1,2026-05-10 12:04:07.252000,470474157,stability_crash,recoveryd_hal_crashReportService[770]:Crash (ANR) detected. Filename: /data/anr/anr_2026-05-10-14-04-01-847. Process: com.bmwgroup.idnext.launcher (PID: 29599). Exception: . Reason: executing service com.bmwgroup.idnext.launcher/.goodbye.LauncherGoodbyeScreenService. Crash ID: ANR:47988afd45ef68ef63fc4380e47f8cdb3c26ccc6|ver=1.0;vis=0. Foreground: No. Version: 1.0.,WOHNEN,\\\\europe.bmw.corp\\BRIAN\\DE-ECH\\EL-5_SP25_L\\G070\\CV46941\\20260511_0616\\,WBY71HY000CV46941,EUR,G070-26-07-405,G70",
                  "3451056,6399403,idcevo-pu2607_26w18.4-1,2026-05-10 12:04:04.916000,470450801,stability_crash,ActivityManager[1428]:ANR in com.bmwgroup.idnext.launcher\\nPID: 29599\\nReason: executing service com.bmwgroup.idnext.launcher/.goodbye.LauncherGoodbyeScreenService\\nErrorId: 4f69a662-0f48-4522-8a3d-e35f2a7ca70c\\nFrozen: false\\nLoad: 8.62 / 13.77 / 15.88\\n----- Output from /proc/pressure/memory -----\\nsome avg10=0.10 avg60=0.10 avg300=0.76 total=320550750\\nfull avg10=0.10 avg60=0.06 avg300=0.31 total=170123989\\n----- End output from /proc/pressure/memory -----\\n----- Output from /proc/pressure/cpu -----\\nsome avg10=12.76 avg60=13.42 avg300=18.46 total=13871967348\\nfull avg10=0.00 avg60=0.00 avg300=0.00 total=0\\n----- End output from /proc/pressure/cpu -----\\n----- Output from /proc/pressure/io -----\\nsome avg10=0.00 avg60=0.00 avg300=0.10 total=53954916\\nfull avg10=0.00 avg60=0.00 avg300=0.04 total=18135203\\n----- End output from /proc/pressure/io -----\\n\\nCPU usage from 210955ms to -1ms ago (2026-05-10 14:00:30.884 to 2026-05-10 14:04:01.821):\\n  22% 1935/com.android.systemui: 18% user + 4.1% kernel / faults: 21043 minor 19 majo,WOHNEN,\\\\europe.bmw.corp\\BRIAN\\DE-ECH\\EL-5_SP25_L\\G070\\CV46941\\20260511_0616\\,WBY71HY000CV46941,EUR,G070-26-07-405,G70",
                  "3451057,6399403,idcevo-pu2607_26w18.4-1,2026-05-10 12:04:05.502000,470456646,stability_crash,recoveryd_hal_crashReportService[770]:Crash (ANR) detected. Filename: /mnt/dropbox/system_app_anr@1778414644655.txt. Process: com.bmwgroup.idnext.launcher (PID: 29599). Exception: . Reason: executing service com.bmwgroup.idnext.launcher/.goodbye.LauncherGoodbyeScreenService. Crash ID: ANR:85988e36e732a8122190fd4f786057df4c9ac183|vis=1. Foreground: Yes. Version: .,WOHNEN,\\\\europe.bmw.corp\\BRIAN\\DE-ECH\\EL-5_SP25_L\\G070\\CV46941\\20260511_0616\\,WBY71HY000CV46941,EUR,G070-26-07-405,G70"
                ],
                [
                  "404205,6405599,idcevo-pu2607_26w18.4-1,2026-05-12 09:24:06.260000,69863522,stability_crash,recoveryd_hal_crashReportService[821]:Crash (ANR) detected. Filename: /data/anr/anr_2026-05-12-11-24-01-192. Process: com.bmwgroup.idnext.launcher (PID: 27003). Exception: . Reason: executing service com.bmwgroup.idnext.launcher/.goodbye.LauncherGoodbyeScreenService. Crash ID: ANR:7b1c37c024ee8ca16c3993ec4fd08a8fb9f2ed52|ver=1.0;vis=0. Foreground: No. Version: 1.0.,WOHNEN,\\\\europe.bmw.corp\\BRIAN\\DE-MUC\\EP_3_EP-MTC\\G065\\9103928\\20260512_1151\\,WBA81HV0109103928,EUR,G065-26-07-460,G65",
                  "404203,6405599,idcevo-pu2607_26w18.4-1,2026-05-12 09:24:04.412000,69845308,stability_crash,ActivityManager[1442]:ANR in com.bmwgroup.idnext.launcher\\nPID: 27003\\nReason: executing service com.bmwgroup.idnext.launcher/.goodbye.LauncherGoodbyeScreenService\\nErrorId: 3a0f62c8-3383-4b37-a190-b9d956150fc0\\nFrozen: false\\nLoad: 9.2 / 20.71 / 20.45\\n----- Output from /proc/pressure/memory -----\\nsome avg10=0.04 avg60=0.04 avg300=0.68 total=61454590\\nfull avg10=0.04 avg60=0.03 avg300=0.29 total=31722794\\n----- End output from /proc/pressure/memory -----\\n----- Output from /proc/pressure/cpu -----\\nsome avg10=14.20 avg60=15.20 avg300=22.43 total=1613785146\\nfull avg10=0.00 avg60=0.00 avg300=0.00 total=0\\n----- End output from /proc/pressure/cpu -----\\n----- Output from /proc/pressure/io -----\\nsome avg10=0.00 avg60=0.00 avg300=0.11 total=17479174\\nfull avg10=0.00 avg60=0.00 avg300=0.00 total=4838880\\n----- End output from /proc/pressure/io -----\\n\\nCPU usage from 57017ms to -1ms ago (2026-05-12 11:23:04.197 to 2026-05-12 11:24:01.172):\\n  47% 2810/com.bmwgroup.apinext.doorwindow: 41% user + 5.8% kernel / faults: 26163 minor,WOHNEN,\\\\europe.bmw.corp\\BRIAN\\DE-MUC\\EP_3_EP-MTC\\G065\\9103928\\20260512_1151\\,WBA81HV0109103928,EUR,G065-26-07-460,G65"
                ]
              ]
            }
          }
        }
      },
      JAVA_CRASH: {
        "com.bmwgroup.idnext.navigation": {
          total_occurrences: 310,
          unique_crashes: 3,
          similarity_groups: 1,
          info: {
            "java.lang.NullPointerException: Attempt to invoke virtual method 'double com.bmwgroup.idnext.navigation.api.Location.getLatitude()' on a null object reference": {
              similarity_group_size: 1,
              total_occurrences: 310,
              details: [
                {
                  crashid: "JAVA_CRASH:nav90bc89fac21fdb921473de",
                  foreground: "Yes",
                  app_version: "v4.12",
                  vins: "5UX63JF03V9103929, WBA21HZ040CW30641, WBA81HV0109103928",
                  pin_hash: "b0f7dc68ca2a1de0c765",
                  occurrences: 180,
                  ticket_id: "IDCEVODEV-905121",
                  ticket_title: "NullPointerException in Navigation Location retrieval engine during standby boot",
                  ticket_status: "New",
                  ticket_domain: "Navigation"
                },
                {
                  crashid: "JAVA_CRASH:nav88cf50ab01e1cd7612ef10",
                  foreground: "Yes",
                  app_version: "v4.10",
                  vins: "WBY61HY090CX16578, WBY71HY000CV46941",
                  pin_hash: "ab61208dcf725abefc21",
                  occurrences: 130
                }
              ],
              CSV_search: [
                [
                  "405521,6401011,idcevo-pu2607_26w18.4-1,2026-05-12 10:14:12.331,1024501,stability_crash,AndroidRuntime: FATAL EXCEPTION: main\\nProcess: com.bmwgroup.idnext.navigation, PID: 18910\\njava.lang.NullPointerException: Attempt to invoke virtual method 'double com.bmwgroup.idnext.navigation.api.Location.getLatitude()' on a null object reference\\n\\tat com.bmwgroup.idnext.navigation.MapController.updateCurrentIndicator(MapController.java:312)\\n\\tat com.bmwgroup.idnext.navigation.MapController.onLocationReceived(MapController.java:298)\\n\\tat com.bmwgroup.idnext.navigation.api.LocationManager$1.onCallback(LocationManager.java:88),FAHREN,\\\\europe.bmw.corp\\BRIAN\\DE-MUC\\EP_3_EP-MTC\\G065\\9103928\\20260512_1151\\,WBA81HV0109103928,EUR,G065-26-07-460,G65"
                ]
              ]
            }
          }
        },
        "com.bmwgroup.idnext.vehiclesettings": {
          total_occurrences: 175,
          unique_crashes: 1,
          similarity_groups: 1,
          info: {
            "java.lang.IllegalStateException: MapView has not been initialized or binding was aborted": {
              similarity_group_size: 1,
              total_occurrences: 175,
              details: [
                {
                  crashid: "JAVA_CRASH:settings6021fbcda3012",
                  foreground: "Yes",
                  app_version: "2.1",
                  vins: "5UX63JF07V9072863, WBA81HV0109072874",
                  pin_hash: "281fa0caeb7dd0203f19",
                  occurrences: 175,
                  ticket_id: "IDCEVODEV-882012",
                  ticket_title: "IllegalStateException: MapView uninitialized error when entering chassis control menu",
                  ticket_status: "In Progress",
                  ticket_domain: "Chassis / Vehicle Settings"
                }
              ],
              CSV_search: [
                [
                  "406712,6404981,idcevo-pu2607_26w18.4-1,2026-05-11 15:22:10.053,1091032,stability_crash,AndroidRuntime: FATAL EXCEPTION: main\\nProcess: com.bmwgroup.idnext.vehiclesettings, PID: 12891\\njava.lang.IllegalStateException: MapView has not been initialized or binding was aborted\\n\\tat com.bmwgroup.idnext.vehiclesettings.ChassisMenuFragment.onResume(ChassisMenuFragment.java:94),FAHREN,\\\\europe.bmw.corp\\BRIAN\\DE-MUC\\DTSV_IuK\\G065\\9072874\\20260511_1723\\,WBA81HV0109072874,EUR,G065-26-07-407,G65"
                ]
              ]
            }
          }
        }
      },
      TOMBSTONE: {
        "system_server / surfaceflinger": {
          total_occurrences: 150,
          unique_crashes: 1,
          similarity_groups: 1,
          info: {
            "signal 11 (SIGSEGV), code 1 (SEGV_MAPERR), fault addr 0x0 in /system/lib64/libui.so (android::GraphicBuffer::unlock)": {
              similarity_group_size: 1,
              total_occurrences: 150,
              details: [
                {
                  crashid: "TOMBSTONE:sf012abc89fed01",
                  foreground: "",
                  app_version: "system",
                  vins: "5UX63JF03V9103929, WBA21HZ040CW30641, WBA61HZ02SCV11345, WBY61HY090CX16578",
                  pin_hash: "e0ab20fc77a90b07de25",
                  occurrences: 150,
                  ticket_id: "IDCEVODEV-999012",
                  ticket_title: "SurfaceFlinger SIGSEGV crash during hardware composer layer unlock",
                  ticket_status: "New",
                  ticket_domain: "Graphics"
                }
              ],
              CSV_search: [
                [
                  "408812,6399912,idcevo-pu2607_26w18.4-1,2026-05-10 18:22:11.890,0,stability_crash,*** *** *** *** *** *** *** *** *** *** *** *** *** *** *** ***\\nBuild fingerprint: 'BMW/idcevo-pu2607/idcevo-pu2607_26w18.4-1'\\nRevision: '0'\\nABI: 'arm64'\\nTimestamp: 2026-05-10 18:22:11+0200\\npid: 802, tid: 840, name: SurfaceFlinger  >>> /system/bin/surfaceflinger <<<\\nsignal 11 (SIGSEGV), code 1 (SEGV_MAPERR), fault addr 0x0\\n    x0  0000000000000000  x1  0000007b8a1cda00  x2  0000000000000004  x3  0000000000000000\\nbacktrace:\\n      #00 pc 000000000003e012  /system/lib64/libui.so (android::GraphicBuffer::unlock+32),FAHREN,\\\\europe.bmw.corp\\BRIAN\\DE-MUC\\EP_3_EP-MTC\\G065\\9103929\\20260512_0817\\,5UX63JF03V9103929,USA,G065-26-07-425,G65"
                ]
              ]
            }
          }
        },
        "com.bmwgroup.idnext.audio": {
          total_occurrences: 90,
          unique_crashes: 1,
          similarity_groups: 1,
          info: {
            "signal 6 (SIGABRT) abort routine called from /system/lib64/libaudioclient.so (buffer underflow check fail)": {
              similarity_group_size: 1,
              total_occurrences: 90,
              details: [
                {
                  crashid: "TOMBSTONE:audio60fac012abef",
                  foreground: "No",
                  app_version: "1.2",
                  vins: "WBY71HY040CV12646, WBY71HY040CV46960, WBY81HY040CW30538",
                  pin_hash: "20ab1e7cf20ad901abcf",
                  occurrences: 90
                }
              ],
              CSV_search: [
                [
                  "409921,6395121,idcevo-pu2607_26w18.4-1,2026-05-09 11:15:02.122,0,stability_crash,*** *** *** *** *** *** *** *** *** *** *** *** *** *** *** ***\\npid: 1421, tid: 1450, name: AudioTrackThread  >>> com.bmwgroup.idnext.audio <<<\\nsignal 6 (SIGABRT), code -6 (SI_TKILL), fault addr 0x0\\nbacktrace:\\n      #00 pc 000000000007c0ea  /apex/com.android.runtime/lib64/bionic/libc.so (abort+168)\\n      #01 pc 0000000000021cac  /system/lib64/libaudioclient.so (android::AudioTrack::write+410),FAHREN,\\\\europe.bmw.corp\\BRIAN\\DE-DGF\\FIT-EES25-W2\\G070\\CV12646\\20260512_1343\\,WBY71HY040CV12646,EUR,G070-26-07-360,G70"
                ]
              ]
            }
          }
        }
      }
    }
  }
};
