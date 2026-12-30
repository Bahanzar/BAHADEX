/* The "this PC" card on a store page. The strengths of cards and processors are estimates and are never shown. */
(function () {
    "use strict";
    if (location.hostname !== "store.steampowered.com" || window.sdHardware) return;
    const GPU = [
        "gt 610=2,gt 620=3,gt 630=4,gt 640=7,gtx 645=10,gtx 650=12,gtx 650 ti=15,gtx 650 ti boost=18,gtx 660=20,gtx 660 ti=24,gtx 670=26,gtx 680=30,gtx 690=44,gt 710=3,gt 720=4,",
        "gt 730=6,gt 740=9,gtx 745=11,gtx 750=16,gtx 750 ti=19,gtx 760=26,gtx 760 ti=28,gtx 770=32,gtx 780=39,gtx 780 ti=46,gtx titan=41,gtx titan black=46,gtx titan z=58,",
        "gtx 950=24,gtx 960 2gb=31,gtx 960 4gb=33,gtx 970=49,gtx 980=58,gtx 980 ti=72,gtx titan x=74,gt 1010=9,gt 1030 ddr4=8,gt 1030=14,gtx 1050=23,gtx 1050 3gb=29,",
        "gtx 1050 ti=33,gtx 1060 3gb=50,gtx 1060 5gb=53,gtx 1060 6gb=55,gtx 1070=75,gtx 1070 ti=87,gtx 1080=95,gtx 1080 ti=122,titan x pascal=116,titan xp=126,titan v=142,",
        "gtx 1630=24,gtx 1650=40,gtx 1650 gddr6=43,gtx 1650 super=56,gtx 1660=68,gtx 1660 super=77,gtx 1660 ti=79,rtx 2060 6gb=87+,rtx 2060 12gb=91+,rtx 2060 super=100+,",
        "rtx 2070=104+,rtx 2070 super=118+,rtx 2080=125+,rtx 2080 super=134+,rtx 2080 ti=162+,titan rtx=168+,rtx 3050 6gb=56+,rtx 3050 8gb=75+,rtx 3060 8gb=92+,rtx 3060 12gb=107+,",
        "rtx 3060 ti=141+,rtx 3070=162+,rtx 3070 ti=174+,rtx 3080 10gb=214+,rtx 3080 12gb=226+,rtx 3080 ti=242+,rtx 3090=249+,rtx 3090 ti=272+,rtx 4060=131+,rtx 4060 ti 8gb=160+,",
        "rtx 4060 ti 16gb=163+,rtx 4070=212+,rtx 4070 super=246+,rtx 4070 ti=268+,rtx 4070 ti super=290+,rtx 4080=318+,rtx 4080 super=326+,rtx 4090 d=392+,rtx 4090=412+,",
        "rtx 5050=118+,rtx 5060=168+,rtx 5060 ti 8gb=194+,rtx 5060 ti 16gb=198+,rtx 5070=264+,rtx 5070 ti=344+,rtx 5080=392+,rtx 5090 d=525+,rtx 5090=535+,quadro k620=10,",
        "quadro k2000=11,quadro k2200=16,quadro k4000=17,quadro k4200=24,quadro k5000=25,quadro m2000=21,quadro m4000=38,quadro m5000=48,quadro p400=9,quadro p600=13,",
        "quadro p620=16,quadro p1000=18,quadro p2000=28,quadro p2200=48,quadro p4000=50,quadro p5000=68,quadro p6000=118,t400=14,t600=26,t1000=35,quadro rtx 3000=76+,",
        "quadro rtx 4000=98+,quadro rtx 5000=122+,quadro rtx 6000=155+,rtx a1000=54+,rtx a2000=82+,rtx a2000 12gb=85+,rtx a4000=146+,rtx a4500=174+,rtx a5000=196+,rtx a5500=216+,",
        "rtx a6000=238+,rtx 2000 ada=112+,rtx 4000 sff ada=158+,rtx 4000 ada=196+,rtx 4500 ada=238+,rtx 5000 ada=310+,rtx 6000 ada=388+,rtx pro 2000 blackwell=148+,",
        "rtx pro 4000 blackwell=248+,rtx pro 6000 blackwell=510+,gt 620m=3,gt 630m=4,gt 635m=5,gt 640m=6,gt 650m=8,gtx 660m=9,gtx 670m=11,gtx 670mx=13,gtx 675m=13,gtx 675mx=16,",
        "gtx 680m=20,gt 720m=3,gt 730m=5,gt 740m=6,gt 745m=7,gt 750m=9,gt 755m=10,gtx 760m=11,gtx 765m=13,gtx 770m=16,gtx 780m=23,820m=3,840m=6,gtx 850m=11,gtx 860m=15,",
        "gtx 870m=19,gtx 880m=25,920m=4,920mx=5,930m=6,930mx=7,940m=7,940mx=9,gtx 950m=13,gtx 960m=17,gtx 965m=22,gtx 970m=28,gtx 980m=38,gtx 980 laptop=52,mx110=7,mx130=9,",
        "mx150=12,mx230=10,mx250=13,mx330=12,mx350=18,mx450=24,mx550=28,mx570=38+,gtx 1050 laptop=20,gtx 1050 max-q=21,gtx 1050 ti laptop=30,gtx 1050 ti max-q=26,",
        "gtx 1060 laptop=48,gtx 1060 max-q=41,gtx 1070 laptop=66,gtx 1070 max-q=57,gtx 1080 laptop=84,gtx 1080 max-q=72,gtx 1650 laptop=36,gtx 1650 max-q=31,gtx 1650 ti laptop=40,",
        "gtx 1650 ti max-q=35,gtx 1660 ti laptop=66,gtx 1660 ti max-q=56,rtx 2050 laptop=42+,rtx 2060 laptop=74+,rtx 2060 max-q=63+,rtx 2070 laptop=88+,rtx 2070 max-q=76+,",
        "rtx 2070 super laptop=98+,rtx 2070 super max-q=84+,rtx 2080 laptop=104+,rtx 2080 max-q=90+,rtx 2080 super laptop=114+,rtx 2080 super max-q=96+,rtx 3050 laptop=52+,",
        "rtx 3050 6gb laptop=58+,rtx 3050 ti laptop=60+,rtx 3060 laptop=95+,rtx 3060 max-q=82+,rtx 3070 laptop=116+,rtx 3070 max-q=98+,rtx 3070 ti laptop=126+,",
        "rtx 3080 laptop=132+,rtx 3080 16gb laptop=136+,rtx 3080 max-q=110+,rtx 3080 ti laptop=144+,rtx 4050 laptop=92+,rtx 4060 laptop=124+,rtx 4070 laptop=146+,",
        "rtx 4080 laptop=206+,rtx 4090 laptop=246+,rtx 5050 laptop=108+,rtx 5060 laptop=146+,rtx 5070 laptop=172+,rtx 5070 ti laptop=232+,rtx 5080 laptop=276+,",
        "rtx 5090 laptop=318+,rtx a1000 laptop=46+,rtx a2000 laptop=64+,rtx a3000 laptop=96+,rtx a4000 laptop=92+,rtx a5000 laptop=126+,rtx 1000 ada laptop=78+,",
        "rtx 2000 ada laptop=106+,rtx 3000 ada laptop=134+,rtx 3500 ada laptop=166+,rtx 4000 ada laptop=196+,rtx 5000 ada laptop=232+,hd 5450=2,hd 5570=4,hd 5670=6,hd 5700=9,",
        "hd 5750=8,hd 5770=10,hd 5800=14,hd 5850=14,hd 5870=17,hd 6310=1,hd 6450=3,hd 6570=6,hd 6670=7,hd 6700=10,hd 6770=10,hd 6800=15,hd 6850=14,hd 6870=17,hd 6900=21,",
        "hd 6950=20,hd 6970=23,hd 7730=8,hd 7750=11,hd 7770=14,hd 7790=17,hd 7850=20,hd 7870=25,hd 7870 xt=28,hd 7950=31,hd 7970=36,hd 7970 ghz=39,hd 7990=54,r5 230=3,r7 240=6,",
        "r7 250=9,r7 250x=14,r7 260=15,r7 260x=17,r7 265=21,r9 270=24,r9 270x=26,r9 280=31,r9 280x=37,r9 285=31,r9 290=47,r9 290x=51,r9 295x2=68,r7 360=17,r7 370=22,r9 380 2gb=32,",
        "r9 380 4gb=34,r9 380x=38,r9 390=50,r9 390x=54,r9 nano=53,r9 fury=54,r9 fury x=58,radeon pro duo=72,rx 460 2gb=20,rx 460 4gb=22,rx 470 4gb=44,rx 470 8gb=46,rx 480 4gb=50,",
        "rx 480 8gb=53,rx 540=13,rx 550 2gb=15,rx 550 4gb=16,rx 560 2gb=21,rx 560 4gb=23,rx 560d=20,rx 570 4gb=46,rx 570 8gb=48,rx 580 2048sp=48,rx 580 4gb=54,rx 580 8gb=57,",
        "rx 590 gme=59,rx 590=64,rx vega 56=78,rx vega 64=88,vega frontier=86,radeon vii=108,rx 5300=47,rx 5500=54,rx 5500 xt 4gb=57,rx 5500 xt 8gb=62,rx 5600=84,rx 5600 xt=93,",
        "rx 5700=104,rx 5700 xt=117,rx 6300=30+,rx 6400=42+,rx 6500 xt 4gb=52+,rx 6500 xt 8gb=55+,rx 6600=102+,rx 6600 xt=121+,rx 6650 xt=126+,rx 6700=136+,rx 6700 xt=154+,",
        "rx 6750 gre 10gb=136+,rx 6750 gre 12gb=152+,rx 6750 xt=162+,rx 6800=187+,rx 6800 xt=216+,rx 6900 xt=233+,rx 6950 xt=248+,rx 7400=72+,rx 7600=126+,rx 7600 xt=132+,",
        "rx 7700 xt=189+,rx 7800 xt=224+,rx 7900 gre=245+,rx 7900 xt=288+,rx 7900 xtx=334+,rx 9060=152+,rx 9060 xt 8gb=184+,rx 9060 xt 16gb=192+,rx 9070 gre=248+,rx 9070=294+,",
        "rx 9070 xt=338+,radeon pro wx 3100=14,radeon pro wx 4100=22,radeon pro wx 5100=38,radeon pro wx 7100=48,radeon pro w5500=58,radeon pro w5700=96,radeon pro w6400=40+,",
        "radeon pro w6600=92+,radeon pro w6800=182+,radeon pro w7500=94+,radeon pro w7600=116+,radeon pro w7700=172+,radeon pro w7800=238+,radeon pro w7900=310+,hd 6600m=5,",
        "hd 6700m=6,hd 7400m=3,hd 7670m=5,hd 7730m=7,hd 7870m=11,hd 7970m=19,hd 8670m=5,hd 8750m=7,hd 8870m=11,hd 8970m=20,r5 m230=4,r5 m330=4,r7 m260=6,r7 m265=7,r7 m340=6,",
        "r7 m360=7,r7 m440=6,r7 m445=7,r9 m265x=11,r9 m275x=13,r9 m290x=21,r9 m295x=26,r9 m375=12,r9 m395x=28,rx 540x=13,rx 550x=16,rx 560x=22,rx 580 laptop=46,rx 5300m=38,",
        "rx 5500m=52,rx 5600m=78,rx 5700m=94,rx 6300m=28+,rx 6450m=36+,rx 6500m=46+,rx 6550m=52+,rx 6550s=48+,rx 6600m=86+,rx 6600s=78+,rx 6650m=92+,rx 6650m xt=100+,",
        "rx 6700m=112+,rx 6700s=96+,rx 6800m=138+,rx 6800s=114+,rx 6850m xt=152+,rx 7600s=102+,rx 7600m=106+,rx 7600m xt=122+,rx 7700s=124+,rx 7900m=196+,arc a310=28+,",
        "arc a380=38+,arc a580=92+,arc a750=112+,arc a770 8gb=119+,arc a770 16gb=122+,arc b570=122+,arc b580=140+,arc pro a40=34+,arc pro a60=62+,arc pro b50=98+,arc pro b60=148+,",
        "arc a350m=29+,arc a370m=34+,arc a530m=62+,arc a550m=74+,arc a570m=78+,arc a730m=88+,arc a770m=104+,hd baytrail=1,hd 400=2,hd 2000=1,hd 2500=2,hd 3000=2,hd 4000=3,",
        "hd 4200=3,hd 4400=4,hd 4600=4,iris 5100=6,iris pro 5200=9,hd 5300=4,hd 5500=5,hd 6000=6,iris 6100=7,iris pro 6200=11,hd 510=3,hd 515=4,hd 520=5,hd 530=5,iris 540=8,",
        "iris 550=9,iris pro 580=13,hd 610=4,hd 615=4,hd 620=5,hd 630=6,iris plus 640=9,iris plus 650=10,iris plus 655=11,uhd 600=3,uhd 605=4,uhd 610=4,uhd 615=5,uhd 617=5,",
        "uhd 620=5,uhd 630=6,uhd g1=7,iris plus g4=10,iris plus g7=12,uhd 710=6,uhd 730=8,uhd 750=9,uhd 770=10,iris xe 48eu=10,iris xe 64eu=12,iris xe 80eu=14,iris xe 96eu=16,",
        "arc 4-core=18+,arc 7-core=24+,arc 8-core=28+,arc 130v=31+,arc 140v=35+,arc 130t=33+,arc 140t=38+,arc b370=55+,arc b390=58+,radeon r5 igpu=5,radeon r7 igpu=8,vega 3=7,",
        "vega 6=11,vega 7=13,vega 8=15,vega 9=16,vega 10=16,vega 11=17,steam deck=22+,radeon 610m=9+,radeon 660m=18+,radeon 680m=24+,radeon 740m=17+,radeon 760m=25+,",
        "radeon 780m=30+,radeon 840m=20+,radeon 860m=27+,radeon 880m=32+,radeon 890m=36+,radeon 8040s=52+,radeon 8050s=102+,radeon 8060s=122+,8600 gt=1,8800 gt=3,8800 gts=3,",
        "8800 gtx=4,9500 gt=1,9600 gt=2,9800 gt=3,9800 gtx=4,gt 220=1,gt 240=2,gts 250=4,gtx 260=6,gtx 275=7,gtx 280=8,gtx 285=8,gts 450=7,gtx 460=10,gtx 465=11,gtx 470=13,",
        "gtx 480=16,gt 430=3,gt 440=4,gtx 550 ti=9,gtx 560=13,gtx 560 ti=15,gtx 570=17,gtx 580=20,gt 1030 gddr5=14,hd 3850=3,hd 3870=3,hd 4650=1,hd 4670=2,hd 4770=4,hd 4830=4,",
        "hd 4850=5,hd 4870=6,hd 4890=7,hd 5550=3,hd 5830=12,hd 6750=9,hd 6790=12,hd 7660d=5",
    ].join("");
    const SAME = [
        "gtx 650ti=gtx 650 ti,gtx 660ti=gtx 660 ti,gtx 750ti=gtx 750 ti,gtx 760ti=gtx 760 ti,gtx 780ti=gtx 780 ti,gtx 960=gtx 960 2gb,gtx 980ti=gtx 980 ti,gtx 1050ti=gtx 1050 ti,",
        "gtx 1060=gtx 1060 6gb,gtx 1070ti=gtx 1070 ti,gtx 1080ti=gtx 1080 ti,gtx 1650s=gtx 1650 super,gtx 1650 ti=gtx 1650 ti laptop,gtx 1650ti=gtx 1650 ti laptop,",
        "gtx 1660s=gtx 1660 super,gtx 1660ti=gtx 1660 ti,rtx 2050=rtx 2050 laptop,rtx 2060=rtx 2060 6gb,rtx 2060s=rtx 2060 super,rtx 2070s=rtx 2070 super,rtx 2080s=rtx 2080 super,",
        "rtx 2080ti=rtx 2080 ti,rtx 3050=rtx 3050 8gb,rtx 3060=rtx 3060 12gb,rtx 3060ti=rtx 3060 ti,rtx 3070ti=rtx 3070 ti,rtx 3080=rtx 3080 10gb,rtx 3080ti=rtx 3080 ti,",
        "rtx 3090ti=rtx 3090 ti,rtx 4060ti=rtx 4060 ti 8gb,rtx 4060 ti=rtx 4060 ti 8gb,rtx 4070s=rtx 4070 super,rtx 4070ti=rtx 4070 ti,rtx 4070 ti s=rtx 4070 ti super,",
        "rtx 4080s=rtx 4080 super,rtx 5060ti=rtx 5060 ti 16gb,rtx 5060 ti=rtx 5060 ti 16gb,rtx 5070ti=rtx 5070 ti,r9 380=r9 380 4gb,rx 460=rx 460 4gb,rx 470=rx 470 4gb,",
        "rx 480=rx 480 8gb,rx 550=rx 550 2gb,rx 560=rx 560 4gb,rx 570=rx 570 4gb,rx 580=rx 580 8gb,rx 5500 xt=rx 5500 xt 8gb,rx 5500xt=rx 5500 xt 8gb,rx 5600xt=rx 5600 xt,",
        "rx 5700xt=rx 5700 xt,rx 6500 xt=rx 6500 xt 4gb,rx 6500xt=rx 6500 xt 4gb,rx 6600xt=rx 6600 xt,rx 6650xt=rx 6650 xt,rx 6700xt=rx 6700 xt,rx 6750xt=rx 6750 xt,",
        "rx 6800xt=rx 6800 xt,rx 6900xt=rx 6900 xt,rx 6950xt=rx 6950 xt,rx 7600xt=rx 7600 xt,rx 7700xt=rx 7700 xt,rx 7800xt=rx 7800 xt,rx 7900xt=rx 7900 xt,rx 7900xtx=rx 7900 xtx,",
        "rx 9060 xt=rx 9060 xt 16gb,rx 9060xt=rx 9060 xt 16gb,rx 9070xt=rx 9070 xt,vega 56=rx vega 56,vega 64=rx vega 64,arc a770=arc a770 16gb,uhd graphics 620=uhd 620,",
        "uhd graphics 630=uhd 630,uhd graphics 730=uhd 730,uhd graphics 750=uhd 750,uhd graphics 770=uhd 770,iris xe graphics=iris xe 96eu,iris xe=iris xe 96eu,",
        "amd custom gpu 0405=steam deck",
    ].join("");
    const CPU = [
        "core 2 quad q6600=18,core 2 quad q9550=22,celeron g5905=22,celeron g6900=34,pentium g3220=20,pentium g3258=25,pentium g4400=24,pentium g4560=34,pentium g4600=35,",
        "pentium g4620=36,pentium g5400=36,pentium g5500=37,pentium g5600=38,pentium g6400=40,pentium g6500=42,pentium g6600=43,pentium g7400=54,intel 300=60,n95=48,n97=52,",
        "n100=50,n150=54,n200=44,i3-n305=60,xeon e3-1230 v2=48,xeon e3-1240 v2=50,xeon e3-1230 v3=56,xeon e3-1231 v3=58,xeon e3-1240 v3=58,xeon e3-1270 v3=60,xeon e5-1650 v2=56,",
        "xeon e5-1650 v3=64,xeon e5-2620 v3=50,xeon e5-2640 v3=56,xeon e5-2650 v2=48,xeon e5-2666 v3=66,xeon e5-2670=48,xeon e5-2670 v3=62,xeon e5-2678 v3=64,xeon e5-2680 v3=64,",
        "xeon e5-2680 v4=72,xeon e5-2690 v3=68,xeon e5-2690 v4=74,xeon e5-2697 v3=66,xeon e5-2699 v3=68,i3-2100=24,i3-2120=25,i5-2300=32,i5-2400=34,i5-2500=36,i5-2500k=38,",
        "i7-2600=44,i7-2600k=46,i7-2700k=47,i3-3220=27,i3-3240=28,i3-3250=29,i5-3330=36,i5-3340=37,i5-3350p=37,i5-3450=38,i5-3470=39,i5-3550=40,i5-3570=41,i5-3570k=42,i7-3770=50,",
        "i7-3770k=52,i7-3820=48,i7-3930k=56,i7-3960x=57,i7-3970x=59,i3-4130=30,i3-4150=31,i3-4160=32,i3-4170=33,i3-4330=32,i3-4360=33,i5-4430=42,i5-4440=43,i5-4460=44,i5-4570=45,",
        "i5-4590=46,i5-4670=47,i5-4670k=48,i5-4690=48,i5-4690k=50,i7-4770=58,i7-4770k=60,i7-4771=59,i7-4790=61,i7-4790k=65,i7-4820k=54,i7-4930k=62,i7-4960x=64,i5-5675c=54,",
        "i7-5775c=68,i7-5820k=68,i7-5930k=70,i7-5960x=74,i3-6100=36,i3-6300=38,i3-6320=39,i5-6400=46,i5-6402p=47,i5-6500=50,i5-6600=53,i5-6600k=56,i7-6700=65,i7-6700k=71,",
        "i7-6800k=74,i7-6850k=76,i7-6900k=80,i7-6950x=84,i3-7100=38,i3-7300=40,i3-7350k=43,i5-7400=49,i5-7500=53,i5-7600=57,i5-7600k=60,i5-7640x=62,i7-7700=69,i7-7700k=76,",
        "i7-7740x=78,i7-7800x=82,i7-7820x=90,i9-7900x=94,i9-7920x=95,i9-7940x=96,i9-7960x=97,i9-7980xe=98,i3-8100=54,i3-8300=56,i3-8350k=59,i5-8400=80,i5-8500=82,i5-8600=84,",
        "i5-8600k=88,i7-8700=96,i7-8700k=102,i7-8086k=104,i3-9100=58,i3-9100f=58,i3-9300=60,i3-9350kf=63,i5-9400=84,i5-9400f=84,i5-9500=86,i5-9500f=86,i5-9600=88,i5-9600k=92,",
        "i5-9600kf=92,i7-9700=101,i7-9700f=101,i7-9700k=106,i7-9700kf=106,i7-9800x=94,i9-9820x=96,i9-9900=112,i9-9900k=116,i9-9900kf=116,i9-9900ks=119,i9-9900x=98,i9-9920x=100,",
        "i9-9940x=101,i9-9960x=102,i9-9980xe=104,i3-10100=76,i3-10100f=76,i3-10105=78,i3-10105f=78,i3-10300=80,i3-10320=82,i5-10400=98,i5-10400f=98,i5-10500=102,i5-10505=103,",
        "i5-10600=106,i5-10600k=112,i5-10600kf=112,i7-10700=116,i7-10700f=116,i7-10700k=122,i7-10700kf=122,i9-10850k=126,i9-10900=124,i9-10900f=124,i9-10900k=128,i9-10900kf=128,",
        "i9-10900x=102,i9-10920x=104,i9-10940x=106,i9-10980xe=108,i5-11400=108,i5-11400f=108,i5-11500=112,i5-11600=116,i5-11600k=120,i5-11600kf=120,i7-11700=121,i7-11700f=121,",
        "i7-11700k=126,i7-11700kf=126,i9-11900=126,i9-11900f=126,i9-11900k=131,i9-11900kf=131,i3-12100=110,i3-12100f=110,i3-12300=114,i5-12400=130,i5-12400f=130,i5-12490f=135,",
        "i5-12500=134,i5-12600=138,i5-12600k=148,i5-12600kf=148,i7-12700=152,i7-12700f=152,i7-12700k=158,i7-12700kf=158,i9-12900=160,i9-12900f=160,i9-12900k=166,i9-12900kf=166,",
        "i9-12900ks=170,i3-13100=114,i3-13100f=114,i5-13400=138,i5-13400f=138,i5-13490f=144,i5-13500=146,i5-13600=150,i5-13600k=168,i5-13600kf=168,i7-13700=174,i7-13700f=174,",
        "i7-13790f=176,i7-13700k=182,i7-13700kf=182,i9-13900=184,i9-13900f=184,i9-13900k=192,i9-13900kf=192,i9-13900ks=196,i3-14100=118,i3-14100f=118,i5-14400=142,i5-14400f=142,",
        "i5-14490f=148,i5-14500=150,i5-14600=154,i5-14600k=172,i5-14600kf=172,i7-14700=180,i7-14700f=180,i7-14790f=182,i7-14700k=188,i7-14700kf=188,i9-14900=190,i9-14900f=190,",
        "i9-14900k=198,i9-14900kf=198,i9-14900ks=202,core ultra 5 225=144,core ultra 5 225f=144,core ultra 5 235=152,core ultra 5 245=156,core ultra 5 245k=162,",
        "core ultra 5 245kf=162,core ultra 5 250k plus=172,core ultra 5 250kf plus=172,core ultra 7 265=168,core ultra 7 265f=168,core ultra 7 265k=176,core ultra 7 265kf=176,",
        "core ultra 7 270k plus=186,core ultra 9 285=178,core ultra 9 285k=184,i5-3210m=20,i5-3320m=21,i7-3610qm=33,i7-3630qm=34,i7-3720qm=36,i5-4200u=25,i5-4200m=29,i5-4200h=31,",
        "i5-4210u=26,i5-4210h=32,i7-4500u=29,i7-4510u=30,i7-4700hq=48,i7-4700mq=48,i7-4710hq=49,i7-4720hq=52,i5-5200u=29,i7-5500u=32,i7-5700hq=54,i3-6100u=25,i5-6200u=32,",
        "i5-6300u=34,i5-6300hq=40,i7-6500u=36,i7-6600u=38,i7-6700hq=48,i7-6820hk=52,i3-7100u=28,i5-7200u=35,i5-7300u=36,i5-7300hq=44,i7-7500u=40,i7-7700hq=54,i7-7820hk=58,",
        "i3-8130u=35,i3-8145u=38,i5-8250u=58,i5-8265u=60,i5-8300h=64,i5-8350u=60,i7-8550u=62,i7-8565u=66,i7-8650u=65,i7-8750h=76,i7-8850h=78,i9-8950hk=82,i5-9300h=68,i5-9300hf=68,",
        "i7-9750h=82,i7-9750hf=82,i7-9850h=84,i9-9880h=90,i9-9980hk=94,i3-1005g1=45,i3-10110u=42,i5-10210u=65,i5-10300h=74,i5-1035g1=70,i5-1035g4=71,i5-1035g7=72,i5-10400h=76,",
        "i5-10500h=84,i7-10510u=70,i7-1065g7=78,i7-10710u=68,i7-10750h=88,i7-10850h=90,i7-10870h=94,i7-10875h=96,i9-10885h=97,i9-10980hk=100,i3-1115g4=58,i5-11260h=96,",
        "i5-11300h=78,i5-1135g7=82,i5-11400h=100,i5-1155g7=88,i7-11370h=84,i7-11375h=86,i7-1165g7=90,i7-11800h=112,i7-1185g7=94,i7-1195g7=98,i9-11900h=116,i9-11980hk=120,",
        "i3-1215u=83,i5-1235u=86,i5-1240p=102,i5-12450h=108,i5-12450hx=112,i5-12500h=118,i5-12600h=122,i5-12600hx=126,i7-1255u=92,i7-1260p=108,i7-12650h=124,i7-1270p=112,",
        "i7-12700h=130,i7-1280p=116,i7-12800h=133,i7-12800hx=138,i9-12900h=136,i9-12900hk=138,i9-12900hx=146,i3-1315u=87,i5-1334u=90,i5-1335u=92,i5-1340p=106,i5-13420h=112,",
        "i5-13450hx=124,i5-13500h=124,i5-13500hx=132,i5-13600h=128,i5-13600hx=136,i7-1355u=98,i7-1360p=114,i7-13620h=126,i7-13650hx=140,i7-1370p=120,i7-13700h=138,i7-13700hx=148,",
        "i7-13705h=138,i7-13800h=142,i7-13850hx=154,i9-13900h=146,i9-13900hk=148,i9-13900hx=162,i9-13905h=146,i9-13950hx=165,i9-13980hx=168,i5-14450hx=130,i5-14500hx=138,",
        "i7-14650hx=150,i7-14700hx=158,i9-14900hx=174,core 3 100u=90,core 5 120u=108,core 7 150u=102,core 5 210h=116,core 5 220h=124,core 7 240h=130,core 7 250h=138,",
        "core 9 270h=146,core ultra 5 115u=90,core ultra 5 125u=96,core ultra 5 135u=98,core ultra 5 125h=118,core ultra 5 135h=122,core ultra 7 155u=104,core ultra 7 165u=106,",
        "core ultra 7 155h=130,core ultra 7 165h=134,core ultra 9 185h=138,core ultra 5 225u=106,core ultra 5 235u=108,core ultra 7 255u=114,core ultra 7 265u=116,",
        "core ultra 5 226v=114,core ultra 5 228v=116,core ultra 5 236v=118,core ultra 5 238v=119,core ultra 7 256v=124,core ultra 7 258v=126,core ultra 7 266v=127,",
        "core ultra 7 268v=128,core ultra 9 288v=132,core ultra 5 225h=132,core ultra 5 235h=136,core ultra 7 255h=146,core ultra 7 265h=150,core ultra 9 285h=154,",
        "core ultra 5 235hx=146,core ultra 5 245hx=152,core ultra 7 255hx=164,core ultra 7 265hx=170,core ultra 7 275hx=176,core ultra 9 285hx=182,core ultra 5 322=104,",
        "core ultra 5 325=118,core ultra 5 332=108,core ultra 5 335=122,core ultra 7 355=130,core ultra 7 365=134,core ultra 5 328h=138,core ultra 5 338h=144,",
        "core ultra x7 358h=158,core ultra 7 368h=162,core ultra 7 386h=166,core ultra x9 378h=168,core ultra 9 386h=170,core ultra x9 388h=174,phenom ii x4 955=21,",
        "phenom ii x4 965=23,phenom ii x6 1055t=26,phenom ii x6 1090t=28,phenom ii x6 1100t=29,a6-5400k=11,a8-5600k=18,a8-6600k=20,a8-7600=21,a8-7650k=22,a10-5800k=20,",
        "a10-6800k=22,a10-7700k=23,a10-7800=24,a10-7850k=25,a10-7860k=25,a10-7870k=26,a10-7890k=27,a12-9800=28,athlon x4 740=19,athlon x4 750k=20,athlon x4 760k=22,",
        "athlon x4 845=24,athlon x4 860k=24,athlon x4 870k=25,athlon x4 880k=26,athlon x4 950=27,athlon 200ge=28,athlon 220ge=29,athlon 240ge=30,athlon 3000g=31,athlon 3050u=26,",
        "athlon 3150u=29,fx-4100=20,fx-4130=21,fx-4170=22,fx-4300=22,fx-4350=24,fx-6100=26,fx-6200=28,fx-6300=30,fx-6350=32,fx-8120=29,fx-8150=31,fx-8300=34,fx-8320=36,",
        "fx-8320e=35,fx-8350=40,fx-8370=41,fx-8370e=39,fx-9370=42,fx-9590=44,ryzen 3 1200=44,ryzen 3 1300=46,ryzen 3 1300x=48,ryzen 5 1400=58,ryzen 5 1500=60,ryzen 5 1500x=62,",
        "ryzen 5 1600=72,ryzen 5 1600 af=80,ryzen 5 1600x=75,ryzen 7 1700=76,ryzen 7 1700x=78,ryzen 7 1800x=80,ryzen 3 2200g=48,ryzen 3 2300x=52,ryzen 5 2400g=63,ryzen 5 2500x=66,",
        "ryzen 5 2600=82,ryzen 5 2600e=78,ryzen 5 2600x=86,ryzen 7 2700=85,ryzen 7 2700e=81,ryzen 7 2700x=90,ryzen 3 3100=76,ryzen 3 3200g=52,ryzen 3 3300x=90,ryzen 5 3400g=68,",
        "ryzen 5 3500=82,ryzen 5 3500x=84,ryzen 5 3600=97,ryzen 5 3600x=100,ryzen 5 3600xt=102,ryzen 7 3700x=105,ryzen 7 3800x=107,ryzen 7 3800xt=109,ryzen 9 3900=107,",
        "ryzen 9 3900x=110,ryzen 9 3900xt=112,ryzen 9 3950x=112,ryzen 3 4100=68,ryzen 3 4300g=70,ryzen 5 4500=84,ryzen 5 4600g=86,ryzen 5 4650g=86,ryzen 7 4700g=96,",
        "ryzen 7 4750g=96,ryzen 3 5300g=82,ryzen 5 5500=104,ryzen 5 5500gt=102,ryzen 5 5500x3d=146,ryzen 5 5600g=103,ryzen 5 5600gt=105,ryzen 5 5600=124,ryzen 5 5600f=123,",
        "ryzen 5 5600t=126,ryzen 5 5600x=128,ryzen 5 5600xt=130,ryzen 5 5600x3d=154,ryzen 7 5700=114,ryzen 7 5700g=112,ryzen 7 5700x=132,ryzen 7 5700x3d=158,ryzen 7 5800=133,",
        "ryzen 7 5800x=136,ryzen 7 5800xt=138,ryzen 7 5800x3d=168,ryzen 9 5900=136,ryzen 9 5900x=140,ryzen 9 5900xt=142,ryzen 9 5950x=142,ryzen 5 7400f=148,ryzen 5 7500f=156,",
        "ryzen 5 7500x3d=188,ryzen 5 7600=160,ryzen 5 7600x=165,ryzen 5 7600x3d=196,ryzen 7 7700=168,ryzen 7 7700x=174,ryzen 7 7800x3d=218,ryzen 9 7900=172,ryzen 9 7900x=178,",
        "ryzen 9 7900x3d=200,ryzen 9 7950x=182,ryzen 9 7950x3d=216,ryzen 3 8300g=110,ryzen 5 8400f=136,ryzen 5 8500g=126,ryzen 5 8600g=140,ryzen 7 8700f=150,ryzen 7 8700g=148,",
        "ryzen 5 9500f=166,ryzen 5 9600=172,ryzen 5 9600x=176,ryzen 7 9700f=180,ryzen 7 9700x=186,ryzen 7 9800x3d=248,ryzen 7 9850x3d=256,ryzen 9 9900x=188,ryzen 9 9900x3d=228,",
        "ryzen 9 9950x=192,ryzen 9 9950x3d=246,ryzen 9 9950x3d2=254,ryzen ai 5 435g=134,ryzen ai 5 435ge=124,ryzen ai 5 440g=144,ryzen ai 5 440ge=134,ryzen ai 7 450g=158,",
        "ryzen ai 7 450ge=146,threadripper 1900x=78,threadripper 1920x=80,threadripper 1950x=82,threadripper 2920x=88,threadripper 2950x=90,threadripper 2970wx=86,",
        "threadripper 2990wx=86,threadripper 3960x=108,threadripper 3970x=110,threadripper 3990x=108,threadripper 5965wx=136,threadripper 5975wx=138,threadripper 5995wx=136,",
        "threadripper 7960x=174,threadripper 7970x=176,threadripper 7980x=176,threadripper 9960x=186,threadripper 9970x=188,threadripper 9980x=188,ryzen 3 2200u=32,",
        "ryzen 3 2300u=38,ryzen 5 2500u=48,ryzen 5 2600h=56,ryzen 7 2700u=52,ryzen 7 2800h=60,ryzen 3 3200u=35,ryzen 3 3250u=36,ryzen 3 3300u=52,ryzen 5 3500u=52,ryzen 5 3550h=62,",
        "ryzen 7 3700u=56,ryzen 7 3750h=66,ryzen 3 4300u=56,ryzen 5 4500u=70,ryzen 5 4600u=78,ryzen 5 4600h=86,ryzen 5 4600hs=84,ryzen 7 4700u=78,ryzen 7 4800u=86,",
        "ryzen 7 4800h=96,ryzen 7 4800hs=94,ryzen 9 4900h=100,ryzen 9 4900hs=98,ryzen 3 5300u=64,ryzen 3 5400u=72,ryzen 3 5425u=74,ryzen 5 5500u=80,ryzen 5 5560u=88,",
        "ryzen 5 5600u=90,ryzen 5 5600h=104,ryzen 5 5600hs=101,ryzen 5 5625u=92,ryzen 7 5700u=88,ryzen 7 5800u=98,ryzen 7 5800h=114,ryzen 7 5800hs=110,ryzen 7 5825u=100,",
        "ryzen 9 5900hs=114,ryzen 9 5900hx=118,ryzen 9 5980hs=116,ryzen 9 5980hx=120,ryzen 5 6600u=96,ryzen 5 6600h=110,ryzen 5 6600hs=108,ryzen 7 6800u=108,ryzen 7 6800h=120,",
        "ryzen 7 6800hs=118,ryzen 9 6900hs=122,ryzen 9 6900hx=124,ryzen 9 6980hs=124,ryzen 9 6980hx=126,ryzen 3 7320u=54,ryzen 5 7520u=58,ryzen 3 7330u=74,ryzen 5 7530u=92,",
        "ryzen 7 7730u=100,ryzen 5 7235hs=86,ryzen 5 7535u=98,ryzen 5 7535hs=108,ryzen 7 7435hs=116,ryzen 7 7735u=108,ryzen 7 7735hs=118,ryzen 5 7540u=108,ryzen 5 7640u=116,",
        "ryzen 5 7640hs=128,ryzen 7 7840u=124,ryzen 7 7840hs=136,ryzen 7 7840h=136,ryzen 9 7940hs=140,ryzen 9 7940h=140,ryzen 5 7645hx=136,ryzen 7 7745hx=146,ryzen 9 7845hx=158,",
        "ryzen 9 7945hx=166,ryzen 9 7945hx3d=204,ryzen 5 8540u=110,ryzen 5 8640u=118,ryzen 5 8640hs=126,ryzen 5 8645hs=130,ryzen 7 8840u=126,ryzen 7 8840hs=134,ryzen 7 8845hs=138,",
        "ryzen 9 8945hs=142,ryzen 9 8940hx=162,ryzen 9 8945hx=168,ryzen ai 5 330=108,ryzen ai 5 340=122,ryzen ai 7 350=136,ryzen ai 7 pro 360=138,ryzen ai 9 365=146,",
        "ryzen ai 9 hx 370=156,ryzen ai 9 hx 375=158,ryzen ai max 380=142,ryzen ai max 385=156,ryzen ai max 390=168,ryzen ai max+ 395=176,ryzen 9 9850hx=172,ryzen 9 9955hx=182,",
        "ryzen 9 9955hx3d=228,steam deck apu=68,ryzen z1=98,ryzen z1 extreme=128,ryzen z2 go=92,ryzen z2=130,ryzen z2 extreme=146,core 2 duo e4300=7,core 2 duo e6600=9,",
        "core 2 duo e7500=12,core 2 duo e8400=13,core 2 duo=9,core 2 quad q8200=17,core 2 quad q9300=20,core 2 quad q9400=21,core 2 quad=18,i3-530=17,i3-540=18,i5-650=20,",
        "i5-660=21,i5-750=26,i5-760=27,i7-860=30,i7-870=31,i7-920=30,i7-930=31,i7-940=32,i7-950=32,i7-960=33,i7-970=40,i7-980x=42,i3-2125=26,i5-2320=33,i5-2310=32,i5-2380p=34,",
        "i5-3350=37,phenom ii x4 940=20,phenom ii x4 945=21,phenom ii x2 550=12,phenom ii x3 720=16,phenom ii x6 1050t=25,phenom 9850=16,athlon ii x4 620=17,athlon ii x4 640=19,",
        "athlon x2 5600+=8,a8-3850=16,a10-5700=19,xeon e5-1620=48,xeon w3520=30",
    ].join("");
    const table = (s) => new Map(s.split(",").map((x) => { const i = x.lastIndexOf("="); return [x.slice(0, i), x.slice(i + 1)]; }));
    const gpus = new Map(), cpus = new Map();
    table(GPU).forEach((v, k) => gpus.set(k, { k, s: parseInt(v, 10), rt: v.endsWith("+") }));
    table(SAME).forEach((v, k) => { if (gpus.has(v) && !gpus.has(k)) gpus.set(k, gpus.get(v)); });
    table(CPU).forEach((v, k) => cpus.set(k, { k, s: parseInt(v, 10) }));
    cpus.forEach((v, k) => { const m = /^core ultra (.+)$/.exec(k); if (m) cpus.set("ultra " + m[1], v); });
    const longest = (map) => Array.from(map.keys()).sort((a, b) => b.length - a.length);
    const gpuKeys = longest(gpus), cpuKeys = longest(cpus);

    function plain(t) {
        return " " + String(t || "").toLowerCase()
            .replace(/[®™©]|\((?:r|tm|c)\)/g, " ").replace(/[\u00a0\u3000\s]+/g, " ")
            .replace(/\(\s*(?:vram\s*)?(\d+)\s*gb?[^)]*\)/g, " $1gb ").replace(/\((super|ti|xt)\)/g, " $1 ")
            .replace(/\b(\d{1,3})\s*gb?\b/g, "$1gb").replace(/[(),;|]/g, " , ")
            .replace(/\s+/g, " ") + " ";
    }
    function plainGpu(t) {
        let s = plain(t)
            .replace(/\b(nvidia|amd|ati|intel|geforce|gforce|graphics card|graphics|series|video card)\b/g, " ")
            .replace(/\bradeon\b(?! (?:\d{3}[ms]|80[456]0s|vii|pro)\b)/g, " ")
            .replace(/\b(gtx|rtx|rx|gt|hd|r[579]|arc)[ -]*([ab]?\d{3,4})/g, "$1 $2")
            .replace(/\b([ab]?\d{3,4})[ -]*(ti|xtx|xt|super|gre)\b/g, "$1 $2").replace(/\b(ti|xt) (super)\b/g, "$1 $2")
            .replace(/\b(mobile|notebook|laptop gpu)\b/g, "laptop").replace(/\bmax q\b/g, "max-q")
            .replace(/\s+/g, " ");
        /* Slips that the pages make: "GTX 3060", "2080RTX", "8800GT", "HD 4000+", "1050M". */
        s = s.replace(/\bgtx ((?:20[5678]|30[5-9]|40[5-9]|50[5-9])0)\b/g, "rtx $1").replace(/\b(\d{4})[ -]?(rtx|gtx)\b/g, "$2 $1")
            .replace(/\b([89][5-8]00)[ -]?(gts?|gtx)\b/g, "$1 $2").replace(/(\d)\+/g, "$1 ").replace(/\b(gtx (?:9[5-8]0|10[5-8]0))m\b/g, (m, a) => (gpus.has(m) ? m : a + " laptop"))
            .replace(/(^|[ /,])((?:6[4-9][05]0|7[6-9]00|90[67]0) xt)(?=[ /,])/g, (m, a, b, i) => (/(rx|hd|gt|gtx|arc|quadro) $/.test(s.slice(0, i + a.length)) ? m : a + "rx " + b));
        /* "GTX 970 / 1060", "GeForce 1080 Ti", "2060 Super": the family is left out. */
        s = s.replace(/(^|[ /,])((?:9[5-8]0|10[1-8]0|16[356]0)(?: ti| super)?)(?=[ /,])/g, (m, a, b, i) => (/(gtx|gt|rx|hd|quadro|rtx) $/.test(s.slice(0, i + a.length)) ? m : a + "gtx " + b))
            .replace(/(^|[ /,])((?:20[5678]0|30[5-9]0|40[5-9]0|50[5-9]0)(?: ti| super)*)(?=[ /,])/g, (m, a, b, i) => (/(gtx|gt|rx|hd|quadro|rtx) $/.test(s.slice(0, i + a.length)) ? m : a + "rtx " + b));
        return s;
    }
    function plainCpu(t) {
        return plain(t)
            .replace(/\b(intel|amd|processor|cpu)\b/g, " ").replace(/\bcore ?(?=i[3579])/g, " ")
            .replace(/\b(i[3579])[ -]*(\d{3,5})/g, "$1-$2").replace(/\b(\d{4,5}) (g|x|k|xt)\b/g, "$1$2")
            .replace(/\bfx[ -]*(\d{4})/g, "fx-$1").replace(/\br([3579]) (?=\d{4})/g, "ryzen $1 ")
            .replace(/\bryzen ?([3579])[ -]*(?=\d{4})/g, "ryzen $1 ").replace(/\bryzen (threadripper)/g, "$1")
            .replace(/\bryzen (\d)([6-9])00(x?)\b/g, (m, a, b, c) => "ryzen " + (b === "6" ? 5 : 7) + " " + a + b + "00" + c).replace(/(\d)\+/g, "$1 ")
            .replace(/\s+/g, " ");
    }
    function names(text, keys, map) {
        let s = text;
        const out = [];
        for (const k of keys) {
            for (let i = s.indexOf(k); i >= 0; i = s.indexOf(k, i + 1)) {
                if (/[\w.+-]/.test(s[i - 1] || " ") || /[\w+-]/.test(s[i + k.length] || " ")) continue;
                out.push({ at: i, p: map.get(k) });
                s = s.slice(0, i) + "#".repeat(k.length) + s.slice(i + k.length);
            }
        }
        return out.sort((a, b) => a.at - b.at).map((x) => x.p);
    }
    const readGpu = (t) => names(plainGpu(t), gpuKeys, gpus);
    function readCpu(t) {
        const s = plainCpu(t), found = names(s, cpuKeys, cpus);
        if (found.length) return found;
        /* A model without an entry stands for the same number with another letter: i5-10500T, i7-9700E. */
        const m = /\b(i[3579]-\d{4,5}|ryzen [3579] \d{4})[a-z]{0,3}\b/.exec(s);
        return m && cpus.has(m[1]) ? [cpus.get(m[1])] : [];
    }
    const maker = (k) => (/^(rtx|gtx|gts|gt|mx\d|\d{3}mx?$|titan|quadro|t\d{3,4}$|[89]\d00 )/.test(k) ? "nv" : /^(arc|hd [2-6]\d{2}$|hd [2-6]000$|uhd|iris|hd bay)/.test(k) ? "in" : "amd");

    /* Old games often name no model ("2 GHz dual core"): a loose answer, with a wider gap before "too weak". */
    const FIRST = { i3: 27, i5: 39, i7: 50, i9: 110, r3: 44, r5: 58, r7: 76, r9: 125 };
    const BY_GEN = { i3: [0, 0, 24, 27, 30, 32, 36, 38, 54, 58, 76, 80, 110, 116, 120], i5: [0, 20, 34, 39, 44, 46, 50, 49, 80, 84, 98, 108, 130, 138, 142], i7: [0, 30, 44, 50, 58, 60, 65, 69, 96, 101, 116, 121, 152, 174, 178] };
    const loose = (s) => (s > 0 ? [{ k: "~", s, loose: true }] : []);
    function guessCpu(t) {
        const s = String(t || "").toLowerCase().replace(/[®™©]|\((?:r|tm)\)/g, " ").replace(/(\d),(\d)/g, "$1.$2").replace(/\s+/g, " ");
        if (!s.trim()) return [];
        const all = [];
        const gen = +(/\b(\d{1,2})(?:st|nd|rd|th)[ -]?gen/.exec(s) || [])[1] || 0;
        for (const m of s.matchAll(/\bi([3579])\b/g)) all.push((gen && (BY_GEN["i" + m[1]] || [])[gen]) || FIRST["i" + m[1]]);
        for (const m of s.matchAll(/\br(?:yzen )?([3579])\b/g)) all.push(FIRST["r" + m[1]]);
        if (!all.length && /\bryzen\b/.test(s)) all.push(FIRST.r3);
        if (all.length) return loose(Math.min(...all));
        const hz = /(\d+(?:\.\d+)?)\s*\+?\s*(ghz|mhz)/.exec(s), ghz = hz ? parseFloat(hz[1]) / (hz[2] === "mhz" ? 1000 : 1) : 0;
        const word = /\b(octa|eight|hexa|six|quad|four|dual|two|duo|x2)\b/.exec(s), num = /\b(\d{1,2})[ -]?(?:x |physical |cpu |logical )?cores?\b/.exec(s);
        const cores = num && +num[1] ? Math.min(+num[1], 16) : word ? { octa: 8, eight: 8, hexa: 6, six: 6, quad: 4, four: 4 }[word[1]] || 2 : 0;
        if (ghz > 0.1 && ghz < 6) return loose(ghz * (cores || 1.5) * 2.4);
        if (cores) return loose(cores * 6);
        return /pentium|celeron|athlon|sempron|core 2|sse[23]|64[ -]?bit|\bx64|\bany\b/.test(s) ? loose(6) : [];
    }
    function guessGpu(t) {
        const s = String(t || "").toLowerCase().replace(/[®™©]|\((?:r|tm)\)/g, " ").replace(/\s+/g, " ");
        const all = [], m = /(\d+(?:[.,]\d+)?)\s*(gb|mb|gigs?|megs?|g\b|m\b)/.exec(s);
        if (m) {
            const v = parseFloat(m[1].replace(",", ".")) / (/^m/.test(m[2]) ? 1024 : 1);
            if (v <= 24) all.push(v <= 0.3 ? 1 : v <= 0.6 ? 2 : v <= 1.1 ? 4 : v <= 2.1 ? 9 : v <= 3.1 ? 18 : v <= 4.1 ? 24 : v <= 6.1 ? 50 : v <= 8.1 ? 60 : 85);
        }
        const dx = /(?:direct ?x|directx|\bdx)[^\d]{0,12}(\d{1,2})/.exec(s);
        if (dx) all.push(+dx[1] >= 12 ? 5 : +dx[1] === 11 ? 3 : 1);
        if (/shader ?model|pixel ?shader|open ?gl|web ?gl|vulkan|direct3d|\bsm ?[2-6]/.test(s)) all.push(/vulkan/.test(s) ? 4 : /open ?gl[^\d]{0,10}4|(?:model|sm) ?[56]/.test(s) ? 3 : 1);
        if (/integrated|on-?board|\bany\b|\bhd graphics|intel (?:hd|uhd|graphics)/.test(s)) all.push(3);
        if (/dedicated|discrete/.test(s) && !/integrated/.test(s)) all.push(6);
        return loose(Math.max(0, ...all));
    }

    /* 2: strong enough, 1: about the same, 0: weaker. Any part on the line will do, so the weakest counts. */
    function against(mine, list, cards) {
        if (!mine || !list.length) return null;
        if (mine.floor) return mine.s >= 1.1 * Math.max(...list.map((p) => p.s)) ? 2 : null;
        if (list[0].loose) return mine.s >= 1.2 * list[0].s ? 2 : mine.s <= 0.6 * list[0].s ? 0 : 1;
        if (list.some((p) => p.k === mine.k)) return 2;
        const own = cards ? list.filter((p) => maker(p.k) === maker(mine.k)) : list;
        const v = (own.length ? own : list).map((p) => p.s).sort((a, b) => a - b), need = v[own.length ? 0 : v.length >> 1];
        return mine.s >= 1.1 * need ? 2 : mine.s <= 0.9 * need ? 0 : 1;
    }
    /* 5: far above the minimum, 4: recommended, 3: close to it, 2: minimum, 1: close to it, 0: below, null: not known. */
    function level(min, rec, far) {
        if (rec === 2) return 4;
        if (rec === 1 && min !== 0) return 3;
        if (rec === null && min === 2 && far) return 5;
        return min;
    }
    const gb = (t) => { const m = /(\d+(?:[.,]\d+)?)\s*(gb|mb)/i.exec(String(t || "")); return m ? parseFloat(m[1].replace(",", ".")) / (/mb/i.test(m[2]) ? 1024 : 1) : 0; };
    const amount = (have, need) => (!have || !need ? null : have >= need * 0.93 ? 2 : 0);

    /* pc: { cpu, gpu, vram, ram }, sizes in GB. min, rec: { cpu, gpu, ram, notes }, the texts of the page. */
    function judge(pc, min, rec) {
        const c = readCpu(pc.cpu)[0] || null, name = String(pc.gpu || "").replace(/\((?:tm|r)\)|[®™]/gi, " ").replace(/\s+/g, " ").trim();
        /* These names cover weak and strong chips alike: enough for a very small game, no answer for the others. */
        const g = /^(amd )?radeon graphics$|^intel (hd |uhd |arc )?graphics( family)?$/i.test(name) ? { k: "?", s: 5, floor: true } : readGpu(pc.gpu)[0] || null;
        const one = (r) => {
            const cards = readGpu(r.gpu), chips = readCpu(r.cpu);
            if (!cards.length) cards.push(...guessGpu(r.gpu));
            if (!chips.length) chips.push(...guessCpu(r.cpu));
            let card = against(g, cards, true);
            const need = Math.max(...[r.gpu, String(r.notes || "").split(/[.\n]/).filter((x) => !/4k|1440|recommend/i.test(x)).join(",")].map((t) => { const m = /(\d+)\s*gb[^,;|/]*vram|vram[^\d,;|/]{0,12}(\d+)\s*gb/i.exec(String(t || "")); return m ? +(m[1] || m[2]) : 0; }));
            if (card === 2 && ((need > 2 && pc.vram && pc.vram < need * 0.9) || (g && !g.rt && cards.length && cards.every((x) => x.rt)))) card = 1;
            const far = (mine, list) => !!mine && !mine.floor && list.length > 0 && mine.s >= 2 * Math.max(...list.map((p) => p.s));
            return { cpu: against(c, chips, false), gpu: card, ram: amount(pc.ram, gb(r.ram)), farCpu: far(c, chips), farGpu: far(g, cards), farRam: pc.ram >= 1.9 * gb(r.ram) };
        };
        const a = one(min || {}), b = one(rec || {});
        const out = { cpu: level(a.cpu, b.cpu, a.farCpu), gpu: level(a.gpu, b.gpu, a.farGpu), ram: level(a.ram, b.ram, a.farRam) };
        /* A part the page does not ask for is left out; one nobody can compare leaves no answer. */
        const said = (k) => /\w/.test(((min || {})[k] || "") + ((rec || {})[k] || ""));
        const open = ["cpu", "gpu"].some((k) => out[k] === null && said(k));
        const got = [out.cpu, out.gpu].filter((x) => x !== null);
        out.all = [...got, out.ram].includes(0) ? 0 : open || !got.length ? null : Math.min(...got, out.ram === null ? 5 : out.ram);
        out.said = { cpu: said("cpu"), gpu: said("gpu"), ram: said("ram") };
        out.known = !!c && !!g && !g.floor;
        return out;
    }

    const TR = /^tr/i.test(document.documentElement.lang || "");
    const L = (en, tr) => (TR ? tr : en);

    /* The library answers with the names and sizes of the parts, nothing else; they stay in this page. */
    function askPc() {
        return new Promise((res) => {
            let left = 60;
            (function go() {
                const bv = window.SteamClient && window.SteamClient.BrowserView;
                if (!window.__sdBV && bv && typeof bv.PostMessageToParent === "function" && typeof bv.RegisterForMessageFromParent === "function") {
                    const subs = new Set();
                    try {
                        bv.RegisterForMessageFromParent((msg, raw) => subs.forEach((f) => { try { f(msg, raw); } catch (e) {} }));
                        window.__sdBV = { on(f) { subs.add(f); return () => subs.delete(f); }, post(m, d) { bv.PostMessageToParent(m, d); } };
                    } catch (e) {}
                }
                const bus = window.__sdBV;
                if (!bus) { if (left-- > 0) setTimeout(go, 100); else res(null); return; }
                const reqId = "pc-" + Date.now();
                const off = bus.on((msg, raw) => {
                    if (msg !== "sd-sf-res") return;
                    let p = null;
                    try { p = JSON.parse(raw); } catch (e) { return; }
                    if (!p || p.reqId !== reqId) return;
                    clearTimeout(t);
                    off();
                    res(p.ok && p.pc ? p.pc : null);
                });
                const t = setTimeout(() => { off(); res(null); }, 12000);
                try { bus.post("sd-sf-req", JSON.stringify({ reqId, op: "pc" })); } catch (e) { clearTimeout(t); off(); res(null); }
            })();
        });
    }

    /* Row names in the languages of the store. */
    const ROWS = {
        cpu: /proce|prosess?or|prozes|процес|处理器|處理器|プロセッサ|프로세서|[iİ]şlemci|suoritin|επεξεργ|xử lý|ประมวลผล|โปรเซสเซอร์/i,
        ram: /memo|mémo|memó|arbeitsspeicher|pami|paměť|памят|памет|пам.ят|内存|記憶體|メモリ|메모리|geheugen|minne|muisti|hukommelse|μνήμη|bộ nhớ|หน่วยความจำ|bellek/i,
        gpu: /graph|graf|gráf|ekran kart|görüntü|v[ií]d[eé]o|видео|відео|显卡|顯示|グラフィ|그래픽|đồ họa|γραφ|กราฟิก/i,
        notes: /note|notlar|hinweis|remarque|nota|uwagi|замечан|приміт|备注|備註|注記|追記|附注|추가 사항|observa|megjegyz|poznám|anmärk|bemærk|merknad|lisätie|σημει|дополн|бележк|opmerk|anmerk|catatan|ghi chú|หมายเหตุ/i,
    };
    function rowsOf(col) {
        const out = {};
        if (!col) return out;
        col.querySelectorAll("li.sd-sm-reqrow").forEach((li) => {
            const name = li.querySelector(":scope > strong"), val = li.querySelector(".sd-sm-reqv");
            if (!name || !val) return;
            const k = ["cpu", "gpu", "ram", "notes"].find((x) => ROWS[x].test(name.textContent));
            if (!k || out[k]) return;
            const c = val.cloneNode(true);
            c.querySelectorAll("br").forEach((b) => b.replaceWith(" / "));
            out[k] = c.textContent.trim();
        });
        return out;
    }

    const near = (v, list) => list.reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a));
    const tidy = (t) => String(t || "").replace(/\((?:r|tm|c)\)|[®™©]/gi, " ").replace(/\s+/g, " ").trim();
    const cpuName = (t) => tidy(t).replace(/\bwith .*graphics.*$| w\/ .*$/i, "").replace(/\b(?:\d+(?:th|st|nd|rd) gen|amd|intel|cpu|processor)\b/gi, " ")
        .replace(/\b(?:\d+|dual|quad|six|eight|twelve|sixteen)[ -]core\b/gi, " ").replace(/@.*$/, "").replace(/\s+/g, " ").trim();
    const gpuName = (t) => tidy(t).replace(/\b(?:nvidia|geforce|intel|gpu)\b/gi, " ").replace(/^\s*amd\b/i, " ").replace(/\bradeon (?=rx)/i, "").replace(/\s+series\b/i, "").replace(/\s+/g, " ").trim();

    const WORD = [
        () => L("Below minimum", "Minimumun altında"), () => L("Close to minimum", "Minimuma yakın"), () => L("Meets minimum", "Minimumu karşılıyor"),
        () => L("Close to recommended", "Önerilene yakın"), () => L("Meets recommended", "Önerileni karşılıyor"),
        () => L("Well above minimum", "Minimumun çok üstünde"),
    ];
    const HEAD = [
        () => L("Might not run well on this PC", "Bu bilgisayarda iyi çalışmayabilir"), () => L("Might run on this PC", "Bu bilgisayarda çalışabilir"),
        () => L("Should run on this PC", "Bu bilgisayarda çalışması beklenir"), () => L("Should run well on this PC", "Bu bilgisayarda iyi çalışması beklenir"),
    ];
    let pcP = null;
    async function show(req) {
        const box = req && req.querySelector(".sysreq_contents"), win = box && (box.querySelector('.game_area_sys_req[data-os="win"]') || box.querySelector(".game_area_sys_req:not([data-os])"));
        if (!win || box.dataset.sdPc) return;
        box.dataset.sdPc = "1";
        const min = rowsOf(win.querySelector(".game_area_sys_req_leftCol, .game_area_sys_req_full")), rec = rowsOf(win.querySelector(".game_area_sys_req_rightCol"));
        if (!["cpu", "gpu", "ram"].some((k) => min[k] || rec[k])) return;
        const pc = await (pcP || (pcP = askPc()));
        if (!pc || !(pc.cpu || pc.gpu)) return;
        const v = judge(pc, min, rec);
        if (v.cpu === null && v.gpu === null && v.ram === null) return;

        const add = (to, tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; to.appendChild(n); return n; };
        const card = document.createElement("section");
        card.className = "sd-sm-pc";
        const head = add(card, "div", "sd-sm-pc-head");
        add(head, "h3", "", v.all === null ? L("This PC", "Bu bilgisayar") : HEAD[Math.min(v.all, 3)]());
        if (v.all !== null) add(head, "span", "", L("Estimate", "Tahmin"));
        const grid = add(card, "div", "sd-sm-pc-parts");
        const part = (k, label, name) => {
            const p = add(grid, "div", ""), x = v[k];
            add(p, "span", "sd-sm-pc-k", label);
            add(p, "span", "sd-sm-pc-v", name || L("Unknown", "Bilinmiyor"));
            add(p, "span", "sd-sm-pc-s" + (x === null ? "" : " is-" + Math.min(x, 4)), x !== null ? WORD[x]() : v.said[k] ? L("Not compared", "Karşılaştırılamadı") : L("Not listed by the game", "Oyun belirtmemiş"));
        };
        const vram = pc.vram >= 1.5 ? ", " + Math.round(pc.vram) + " GB" : "";
        part("cpu", L("Processor", "İşlemci"), cpuName(pc.cpu));
        part("gpu", L("Graphics", "Ekran kartı"), pc.gpu ? gpuName(pc.gpu) + vram : "");
        part("ram", L("Memory", "Bellek"), pc.ram ? near(pc.ram, [1, 2, 3, 4, 6, 8, 10, 12, 16, 18, 20, 24, 32, 36, 40, 48, 64, 80, 96, 128, 192, 256]) + " GB" : "");
        add(card, "p", "", v.all !== null
            ? L("Based on approximate hardware strength, so it can be wrong. It does not guarantee that the game runs on your system.", "Donanımın yaklaşık gücüne göre bir tahmindir, yanılabilir. Oyunun sisteminde çalışacağını garanti etmez.")
            : v.known ? L("This game does not name a processor or graphics card that can be compared.", "Bu oyun karşılaştırılabilecek bir işlemci ya da ekran kartı adı vermiyor.")
                : L("A part of this PC cannot be compared with what the game asks for.", "Bu bilgisayarın bir parçası oyunun istediğiyle karşılaştırılamıyor."));
        box.after(card);
        /* The comparison is with the Windows column. */
        const tabs = () => { const on = box.querySelector(".game_area_sys_req.active"); card.hidden = !!on && on !== win; };
        tabs();
        new MutationObserver(tabs).observe(box, { subtree: true, attributes: true, attributeFilter: ["class"] });
    }
    window.sdHardware = { judge, readCpu, readGpu, guessCpu, guessGpu, show };
    if (window.__sdReq) show(window.__sdReq);
})();
