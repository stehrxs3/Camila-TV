const firebaseConfig = {
  apiKey: "AIzaSyAN9_GKVO_dOnh11QLvOkpektMYcIhEZHo",
  authDomain: "camilatv-e6782.firebaseapp.com",
  databaseURL: "https://camilatv-e6782-default-rtdb.firebaseio.com",
  projectId: "camilatv-e6782",
  storageBucket: "camilatv-e6782.firebasestorage.app",
  messagingSenderId: "909118652874",
  appId: "1:909118652874:web:27b569af78c796b9e58f33",
  measurementId: "G-HW0HS9T0KV"
};

firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.database();

const urlTransmissaoAoVivo = "https://player.kick.com/camilatvplus";

let tokenGeradoCache = "";
document.addEventListener("contextmenu", e => e.preventDefault());
document.addEventListener("keydown", (e) => {
    if (e.key === "F12") {
        e.preventDefault();
        return false;
    }
    if (e.ctrlKey && e.shiftKey && (e.key === "I" || e.key === "i" || e.key === "J" || e.key === "j" || e.key === "C" || e.key === "c")) {
        e.preventDefault();
        return false;
    }
    if (e.ctrlKey && (e.key === "U" || e.key === "u" || e.key === "S" || e.key === "s")) {
        e.preventDefault();
        return false;
    }
});

const listaDeVideos = [
  //Shows//
    {
        id: 1,
        titulo: "The Town",
        categoria: "Shows",
        data: "13 de setembro de 2025",
        capa: "https://drive.google.com/file/d/14zEeyPXmt9DFqf-QKNmoZ-H-6eu653l3/view?usp=sharing",
        banner: "https://drive.google.com/file/d/1nSZi9zZD9gAFKfIq-HuodyjBQx48S1r6/view?usp=sharing",
        descricao: "Camila Cabello sobe ao palco do The Town, em São Paulo, para realizar o último show da aclamada Yours, C Tour. Uma apresentação especial que marca o encerramento de uma era, reunindo grandes sucessos, performances marcantes e toda a energia da artista.",
        videoUrl: "https://player.mediadelivery.net/play/847902/2703d436-2f94-4988-8517-f73cc0b0129e",
        destaque: true,
        isVip: false
    },
    {
        id: 2,
        titulo: "Summer Sonic Tokio",
        categoria: "Shows",
        data: "17 de agosto de 2025",
        capa: "https://drive.google.com/file/d/14hD0E8yvv6OuNbHMx5X-bpzmw6hHOLrW/view?usp=sharing",
        banner: "https://www.summersonic.com/wp/wp-content/uploads/2025/08/005-196.jpg?v=1755512287",
        descricao: "Show que fechou a passagem da cantora pelo festival japonês com chave de ouro e entregou um dos momentos mais aclamados da edição.",
        videoUrl: "https://player.mediadelivery.net/play/847941/79282acd-59cd-495a-a9ea-3b29f18bf5fe",
        destaque: false,
        isVip: false
    },
    {
        id: 3,
        titulo: "IHeartRadio Music Festival",
        categoria: "Shows",
        data: "20 de setembro de 2024",
        capa: "https://drive.google.com/file/d/1qdNAEwL53SX6JMbgR69-WR195Ey18taU/view?usp=sharing",
        banner: "https://media.gettyimages.com/id/2173487877/pt/foto/las-vegas-nevada-camila-cabello-performs-during-the-2024-iheartradio-music-festival-at.jpg?s=612x612&w=0&k=20&c=Tm4ZJmkXVqEa2AEQWhH96NxQlvLFJ4urW-voPR2nOVM=",
        descricao: "Apresentação marcante que trouxe a cantora de jaqueta de couro e botas peludas, remix de funk para Shameless e momentos de carinho com a plateia.",
        videoUrl: "https://drive.google.com/file/d/1LrBfnhdQrIqtVt-AfXON1NPQ_PcpBSYq/view?usp=sharing ",
        destaque: false,
        isVip: false
    },
    {
        id: 4,
        titulo: "Glastonbury",
        categoria: "Shows",
        data: "29 de junho de 2024",
        capa: "https://drive.google.com/file/d/1g4CxfCOddCqVtsvGBhWqJQ0oYmDIu6XV/view?usp=sharing",
        banner: "https://media.gettyimages.com/id/2159836703/pt/foto/glastonbury-england-camila-cabello-performs-on-the-other-stage-during-day-four-of-glastonbury.jpg?s=612x612&w=0&k=20&c=_4Oj66cMwi0ZwZQozs5qzjLh9o-zET8Ajb9uX0KiRsI=",
        descricao: "Apresentação eletrizante no The Other Stage que marcou sua estreia em Worthy Farm com uma estética hyperpop marcante e as faixas do álbum C,XOXO.",
        videoUrl: "https://drive.google.com/file/d/1tvanao8Z-ibcmIqmUVZ281uJwQrL0gOV/view?usp=sharing",
        destaque: false,
        isVip: false
    },
    {
        id: 5,
        titulo: "Rock in Rio Lisboa",
        categoria: "Shows",
        data: "23 de junho de 2024",
        capa: "https://drive.google.com/file/d/1Kd7ab1GKoUScaUz_ejYtICPM2RjqTUeZ/view?usp=sharing",
        banner: "https://images.impresa.pt/expresso/2024-06-24-camilacabelo_mundo_diegopadilha_rirlisboa2024_23jun-7269.jpg-ac3c7552/3x2/mw-694",
        descricao: "Show íconica no Parque do Tejo que marcou o primeiro show solo da cantora em Portugal e a estreia ao vivo das faixas do álbum C,XOXO.",
        videoUrl: " https://drive.google.com/file/d/1q59XB8YsCXEqhIUchKTm8e7I5MTNHmUL/view?usp=sharing",
        destaque: false,
        isVip: false
    },
    {
        id: 6,
        titulo: "Rock in Rio",
        categoria: "Shows",
        data: "10 de setembro de 2022",
        capa: "https://drive.google.com/file/d/1J8wpmKX3NlpfALzwsDzt-Q1vqphDmS1W/view?usp=sharing",
        banner: "https://media.gettyimages.com/id/1422667658/pt/foto/rio-de-janeiro-brazil-camila-cabello-performs-at-the-mundo-stage-during-the-rock-in-rio.jpg?s=612x612&w=0&k=20&c=Q5pZ2vHYsdYBIDJMg43v2xm-dKbMFuhsnsR1zfIQKTE=",
        descricao: "Apresentação histórica no Palco Mundo que enfrentou a chuva com Ai Preto ao lado de L7NNON, Hasta Los Dientes com María Becerra, bordões hilários em português e os maiores sucessos da era Familia.",
        videoUrl: "https://drive.google.com/file/d/1mZhgVpD48lfwNrfqTTFdXIEIKG-amAgC/view?usp=sharing ",
        destaque: false,
        isVip: false
    },
    {
        id: 7,
        titulo: "iHeartRadio Wango Tango",
        categoria: "Shows",
        data: "4 de junho de 2022",
        capa: "https://drive.google.com/file/d/1xHB2Nt1pIU63EbVeRxYiAENKXLTr_B5-/view?usp=sharing",
        banner: "https://media.gettyimages.com/id/1401260356/pt/foto/carson-california-singer-camila-cabello-performing-at-the-iheartradio-concert-at-wango-tango.jpg?s=612x612&w=0&k=20&c=7ricEAvrhF-SlOJZXjL68L95WFKjBEyLDP2HqUPrK8A=",
        descricao: "Show que destacou um mashup surpreendente de No Doubt com Gasolina, muita coreografia e os hits Bam Bam e psychofreak.",
        videoUrl: "https://drive.google.com/file/d/1cWnIDUNJt7O6V9LXKqUqfCzsHYzMW9Pu/view?usp=sharing",
        destaque: false,
        isVip: false
    },
    {
        id: 8,
        titulo: "Global Citizen Live",
        categoria: "Shows",
        data: "25 de setembro de 2021",
        capa: "https://drive.google.com/file/d/1h-1_Z4Am2kQ7tlnj1qEzl3wv9sUQ8KWM/view?usp=sharing",
        banner: "https://media.gettyimages.com/id/1235516869/pt/foto/new-york-ny-camila-cabello-at-global-citizen-live-on-september-25-2021-in-new-york-city.jpg?s=612x612&w=0&k=20&c=0rcdZV303rshiNf4CcbOqtgwuDqgJd8tK3uq6CqOFjM=",
        descricao: "Apresentação marcante no palco de Nova York que uniu grandes colaborações ao vivo, vocais impecáveis e hits globais.",
        videoUrl: "https://drive.google.com/file/d/1HooNrxmYYwGrfNmSAV3ZkjynOur1fcSn/view?usp=sharing ",
        destaque: false,
        isVip: false
    },
    {
        id: 9,
        titulo: "New Music Daily Presents",
        categoria: "Shows",
        data: "21 de novembro de 2019",
        capa: "https://drive.google.com/file/d/1keWZlu0vTUb-hRjnYlSICsl9-RZmLUtr/view?usp=sharing",
        banner: "",
        descricao: "Apresentação intimista promovida pela Apple Music que marcou o lançamento do álbum Romance com orquestra ao vivo.",
        videoUrl: "https://drive.google.com/file/d/1vheqIboEPg5MAeXmJGV-w0kn7qkw9YDO/view?usp=sharing",
        destaque: false,
        isVip: true
    },
    {
        id: 10,
        titulo: "Z100/iHeartRadio Jingle Ball",
        categoria: "Shows",
        data: "2019",
        capa: "https://drive.google.com/file/d/1evOszKIIDdz-l7FrB_qWRTN442BFs_Kz/view?usp=sharing",
        banner: "https://media.gettyimages.com/id/1193821767/pt/foto/new-york-new-york-camila-cabello-performs-onstage-during-iheartradios-z100-jingle-ball-2019.jpg?s=612x612&w=0&k=20&c=K_DrlPmO1IDZecDEAOx3aRu3uXMeLbqHUw-QVuLLNtU=",
        descricao: "Apresentação inesquecível no lendário Madison Square Garden que celebrou o lançamento do álbum Romance com um figurino icônico de pérolas e látex.",
        videoUrl: "https://drive.google.com/file/d/1WlIMxSbr23MvuWBK3DXxfb5WLo2_N7Kr/view?usp=sharing ",
        destaque: false,
        isVip: false
    },
    {
        id: 11,
        titulo: "iHeartRadio Festival",
        categoria: "Shows",
        data: "20 de setembro de 2019",
        capa: "https://drive.google.com/file/d/1IGvISr75wwRMvyOx7kYsZ0DfSHI_RBrf/view?usp=sharing",
        banner: "https://media.gettyimages.com/id/1176060717/pt/foto/las-vegas-nevada-camila-cabello-performs-onstage-during-the-2019-iheartradio-music-festival-at.jpg?s=612x612&w=0&k=20&c=hWKHIApRxAGL7jRlZR_K0dHq_nKSpFfZuGY2XYTtlvc=",
        descricao: "Show incrível na T-Mobile Arena que marcou as primeiras performances ao vivo de Shameless e Liar.",
        videoUrl: "https://drive.google.com/file/d/1t1iFFHp_F7a13glV1E52ObknGh8CbAUy/view?usp=sharing ",
        destaque: false,
        isVip: false
    },
  {
       id: 12,
       titulo: "iHeartRadio Jingleball",
       categoria: "Shows",
       data: "7 de dezembro de 2018",
       capa: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRUW81XbZ89rLiMzMS1-bdEQYljqLsdgzf_pK-5U-EseQ&s=10 ",
       banner: " ",
       descricao: " ",
       videoUrl: "https://drive.google.com/file/d/16PiWLTCSMits6NzQioKY-KlfepQb5Vu6/view?usp=sharing",
       destaque: false,
       isVip: true,
  },
    {
        id: 13,
        titulo: "ACL Festival",
        categoria: "Shows",
        data: "7 de outubro de 2018",
        capa: "https://drive.google.com/file/d/1h3K0-UrJQeFfZz7-EjTXeNS7TkHriUCE/view?usp=sharing",
        banner: "https://media.gettyimages.com/id/1047445328/pt/foto/austin-tx-camila-cabello-performs-during-the-2018-austin-city-limits-music-festival-at-zilker.jpg?s=612x612&w=0&k=20&c=7IOxaq0lDyf7fbETPEZ2r97tc4mG8xoN6XyKBJ-nPao=",
        descricao: "Apresentação inesquecível que levou a energia contagiante da Never Be the Same Tour para os palcos do Texas.",
        videoUrl: "https://drive.google.com/file/d/1q5oXr65BqaAXDzIWxje0oMcPfa8Ong22/view?usp=sharing ",
        destaque: false,
        isVip: false
    },
    {
        id: 14,
        titulo: "Lollapalooza Chicago",
        categoria: "Shows",
        data: "2 de agosto de 2018",
        capa: "https://drive.google.com/file/d/1RhxUSzXCloP-Xs6wY04L-3t9GtBJBMMU/view?usp=sharing",
        banner: "https://media.gettyimages.com/id/1012311284/photo/chicago-il-camila-cabello-performs-at-lollapalooza-2018-in-grant-park-on-august-2-2018-in.jpg?s=612x612&w=0&k=20&c=YVczRSqjEMfj3Syxj9tZHu5Wn4aD-he_COZLZ92ke6Q=",
        descricao: "Show eletrizante que reuniu dançarinos, ritmos caribenhos em Inside Out e um lindo tributo a Elvis Presley.",
        videoUrl: "https://drive.google.com/file/d/12sEa79w7sKmG_vuFmXFZ2XdbU5Tm-E4B/view?usp=sharing ",
        destaque: false,
        isVip: false
    },
    {
        id: 15,
        titulo: "Isle Of Wight Festival",
        categoria: "Shows",
        data: "24 de junho de 2018",
        capa: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRoXP-SWd5YneNoP3PyC_3oxLnoTDmNobRg93JcnUyxZA&s=10",
        banner: "https://i.dailymail.co.uk/i/newpix/2018/06/24/23/4D97737200000578-5880531-In_the_moment_Camila_commanded_attention_as_she_interacted_with_-a-40_1529878946662.jpg",
        descricao: "Show eletrizante da passagem pela Europa que incendiou Newport com os sucessos do álbum Camila e covers inesquecíveis.",
        videoUrl: "https://drive.google.com/file/d/1-WkXRC4LJ-bo4qW8FgvbonDApmDIDNhf/view?usp=sharing",
        destaque: false,
        isVip: false
    },
    {
        id: 16,
        titulo: "Summertime Ball",
        categoria: "Shows",
        data: "9 de junho de 2018",
        capa: "https://drive.google.com/file/d/1A12HXH5OCPRwV9fzD6KEOzpMmf8sGE07/view?usp=sharing",
        banner: "https://metro.co.uk/wp-content/uploads/2018/06/sei_16179016.jpg?quality=90&strip=all",
        descricao: "Show inesquecível que abriu o festival no lotado Estádio de Wembley para 80 mil pessoas com os maiores sucessos do álbum Camila.",
        videoUrl: "https://drive.google.com/file/d/1oN_5bD8RtJgWJ6vwtgjOtSXU16sE_NSy/view?usp=sharing",
        destaque: false,
        isVip: true
    },
    {
        id: 17,
        titulo: "BBC The Biggest Weekend",
        categoria: "Shows",
        data: "27 de maio de 2018",
        capa: "https://media.gettyimages.com/id/962996256/pt/foto/swansea-wales-camila-cabello-performs-during-day-2-of-bbc-radio-1s-biggest-weekend-2018-held-at.jpg?s=612x612&w=0&k=20&c=gtJ8FfYJ4qDDlR12hDG6FkaeMMbLHAy_lcz6y_0bD-o=",
        banner: "https://media.gettyimages.com/id/963001974/pt/foto/swansea-wales-camila-cabello-performs-during-day-2-of-bbc-radio-1s-biggest-weekend-2018-held-at.jpg?s=612x612&w=0&k=20&c=fn4VdBtUD0NbtJkoK9MgBxjMLzVTnzcANdYvti4yI7Q=",
        descricao: "Apresentação marcante no palco principal de Gales que consagrou sua presença nos grandes festivais britânicos da era Camila.",
        videoUrl: "https://drive.google.com/file/d/1ljLF62TXqSpQJYfPP8TnAPFQ9sWG_fi1/view?usp=sharing",
        destaque: false,
        isVip: false
    },
    {
        id: 18,
        titulo: "Lollapalooza Chile",
        categoria: "Shows",
        data: "17 de março de 2018",
        capa: "https://drive.google.com/file/d/1Rcl0shUZ-GV2BRcJsXaJaWd0Nwki8oIm/view?usp=sharing",
        banner: "",
        descricao: "Apresentação inesquecível no Parque O'Higgins onde a cantora superou atrasos e problemas técnicos para entregar um show épico com hits como Inside Out e Havana.",
        videoUrl: " https://drive.google.com/file/d/1XkWEBWotTcN1EKQ9xnhLv5HYkT0KRQ6X/view?usp=sharing",
        destaque: false,
        isVip: false
    },
    {
        id: 19,
        titulo: "Lollapalooza Argentina",
        categoria: "Shows",
        data: "16 de março de 2018",
        capa: "https://drive.google.com/file/d/1ZWvsESis4SFdPYQzzN7ZC_qY-jLKSIeh/view?usp=sharing",
        banner: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRSFyFThZuX9A92iKCnGXm1XN_8s0m1VAqMCPKvB0UQfg&s=10",
        descricao: "Apresentação histórica no Palco Alternativo do Hipódromo de San Isidro que marcou um dos primeiros grandes momentos da cantora promovendo seu álbum solo de estreia.",
        videoUrl: "https://drive.google.com/file/d/1AxapiF2g0T29Wtw4kdu1kC_s22aC4AMk/view?usp=sharing",
        destaque: false,
        isVip: false
    },
    {
        id: 20,
        titulo: "iHeartRadio Festa Latina",
        categoria: "Shows",
        data: "4 de novembro de 2017",
        capa: "https://media.gettyimages.com/id/870318566/pt/foto/miami-fl-camila-cabello-performs-onstage-during-the-iheartradio-fiesta-latina-celebrating-our.jpg?s=612x612&w=0&k=20&c=2X-C0tgCPMFgLAp8EourmteU5xc1FZd150JamU0VUuw=",
        banner: "https://media.gettyimages.com/id/870316968/pt/foto/miami-fl-camila-cabello-performs-onstage-during-the-iheartradio-fiesta-latina-celebrating-our.jpg?s=612x612&w=0&k=20&c=CFSakseKeNi-LeDCb2ttb_9daDS4p_XM6K7dmjw5ECo=",
        descricao: "iHeartRadio Festa Latina em Miami.",
        videoUrl: "https://drive.google.com/file/d/1UwLgz4Q5f2pOGjXd8t6L_Se8pJPCjcsR/view?usp=sharing",
        destaque: false,
        isVip: true
    },
  
//Performances//
      {
        id: 21,
        titulo: "'Havana' Coachella",
        categoria: "Performances",
        data: "12 de abril de 2026",
        capa: "https://drive.google.com/file/d/1aata9Idk3Uoj3h-q6VuY0of4zDTgn7a0/view?usp=sharing",
        banner: " ",
        descricao:" ",
        videoUrl: "",
        destaque: false,
        isVip: false
      },
  {
       id: 22,
       titulo: "'June Gloom e Godspeed' MTV Video Music Awards", 
       categoria: "Performances",
       data: "11 de setembro de 2024",
       capa: "https://drive.google.com/file/d/1UbpdBEdti7_IprUWzd9qOnZX42zuQweP/view?usp=sharing",
       banner:" ",
       descricao: " ",
       destaque: false,
       isVip: false
  },
  {
       id: 23,
       titulo: "'I LUV IT' The Tonight Show Starring Jimmy Fallon", 
       categoria: "Performances",
       data: "12 de junho de 2024",
       capa: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTdZcbXuzO4RgLNfeg14axYOL_psOIxf-nY8xS_b9eO6w&s",
       banner:" ",
       descricao: " ",
       destaque: false,
       isVip: false
  },
  {
        id: 24,
        titulo: "'I LUV IT' Coachella",
        categoria: "Performances",
        data: "19 de abril de 2024",
        capa: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRmX4meGWiYtVZyaO6KmrHL8UhsYztMMPNVf3BHZaaT9Q&s=10https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRmX4meGWiYtVZyaO6KmrHL8UhsYztMMPNVf3BHZaaT9Q&s=10",
        banner: " ",
        descricao:" ",
        videoUrl: "",
        destaque: false,
        isVip: false
      },
     {
        id: 25,
        titulo: "Concert for Ukraine",
        categoria: "Performances",
        data: "29 de março de 2022",
        capa: "",
        banner: "",
        descricao: "",
        videoUrl: "https://drive.google.com/file/d/15H8yyufz6ALLAdBClw1tF2dDv_UjJ9VA/view?usp=sharing",
        destaque: false,
        isVip: false
    },   
     {
        id: 26,
        titulo: "'Bam Bam' The Late Late Show with James Corden",
        categoria: "Performances",
        data: "3 de março de 2022",
        capa: "",
        banner: "",
        descricao: "",
        videoUrl: "https://drive.google.com/file/d/10JWX_jzFuihaRo0WOE2klINPhgRvXtfn/view?usp=sharing",
        destaque: false,
        isVip: false
    },   
      {
       id: 27,
       titulo: "'First Man' Grammy Awards",
       categoria: "Performances",
       data: "26 de janeiro de 2020",
       capa: "",
       banner: "",
       descricao: "",
       videoUrl: "https://drive.google.com/file/d/1aeN0qeV2HmIPRAfH12NsF4znZm5HTA9i/view?usp=sharing",
       destaque: false,
       isVip: false
    },   
   
     {
       id: 28 ,
       titulo: "'Havana' Grammy Awards",
       categoria: "Performances",
       data: " 10 de fevereiro de 2019",
       capa: "",
       banner: "",
       descricao: "",
       videoUrl: "https://drive.google.com/file/d/1JCQ3hAxAAXuVL0IK36R5b5El2asT1bAj/view?usp=sharing",
       destaque: false,
       isVip: false
    },   
     {
       id: 29,
       titulo: "'Never Be The Same' Dick Clark's Rockin' New Year's Eve", 
       categoria: "Performances",
       data: "31 de dezembro de 2018",
       capa: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSg10G3WaTSQNLSG5l0X_JwKH1cY9fDJliGU12Bq3m7SQ&s=10",
       banner:" ",
       descricao: " ",
       videoUrl: "https://drive.google.com/file/d/1yNnoyd84Y_Nwpp9SM_xJ8eAw-DXrffYb/view?usp=sharing",
       destaque: false,
       isVip: true
  },
  {
        id: 30,
        titulo: "'Havana' iHeart Radio Music Awards",
        categoria: "Performances",
        data: "11 de março de 2018",
        capa: "",
        banner: "",
        descricao: "",
        videoUrl: "",
        destaque: false,
        isVip: false
    },   
   {
        id:31 ,
        titulo: "'Never Be The Same' Dancing on Ice ",
        categoria: "Performances",
        data: "18 de fevereiro de 2018",
        capa: "",
        banner: "",
        descricao: "",
        videoUrl: "https://drive.google.com/file/d/1vIjxEavUE8diIBn65rgpcNiTaZbjE40g/view?usp=sharing",
        destaque: false,
        isVip: false
    },   
  {
       id: 32,
       titulo: "'Havana' The Graham Norton Show",
       categoria: "Performances",
       data: " 15 de fevereiro de 2018",
       capa: "",
       banner: "",
       descricao: "",
       videoUrl: "https://drive.google.com/file/d/12Tt5PPpjIMK6kXiSCPhI2ay8z4stzaIg/view?usp=sharing",
       destaque: false,
       isVip: false
    },   
  {
       id: 33 ,
       titulo: "'Never Be the Same' The Ellen DeGeneres Show",
       categoria: "Performances",
       data: "17  de janeiro de 2018",
       capa: "",
       banner: "",
       descricao: "",
       videoUrl: "https://drive.google.com/file/d/1JIY7NsxlqtD65LlEJYt9DtS-t8FWNVAg/view?usp=sharing",
       destaque: false,
       isVip: false
    },   
  {
       id:34 ,
       titulo: "'Never Be the Same' Good Morning America",
       categoria: "Performances",
       data: "12 de janeiro de 2018",
       capa: "",
       banner: "",
       descricao: "",
       videoUrl: "https://drive.google.com/file/d/10J4AvTuahdYM4NNh20kZMYN77FYX-VV8/view?usp=sharing",
       destaque: false,
       isVip: false
    },   
  
   {
        id: 35,
        titulo: "'Never Be the Same' The Tonight Show Starring Jimmy Fallon",
        categoria: "Performances",
        data: "10 de janeiro de 2018",
        capa: "",
        banner: "",
        descricao: "",
        videoUrl: "https://drive.google.com/file/d/11LOoDR7ppXcKnm-MBowDF1TLvUtFCft1/view?usp=sharing",
        destaque: false,
        isVip: true
    },   
  
        {
        id: 36 ,
        titulo: "'Havana' Dick Clark's Rockin' New Year's Eve",
        categoria: "Performances",
        data: "31 de dezembro de 2017",
        capa: "https://akns-images.eonline.com/eol_images/Entire_Site/20171131/rs_634x1024-171231174917-634.camila-cabello-nye.ct.123117.jpg?fit=around%7C634:1024&output-quality=90&crop=634:1024;center,top",
        banner: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT65ebuVGsjDtV5Vz50jc7RfdDbSLsmRbT-3z-x0rHlOQ&s=10",
        descricao: "Apresentação inesquecível na Times Square na virada de ano que impulsionou o hit rumo ao topo da Billboard Hot 100.",
        videoUrl: "https://drive.google.com/file/d/1trSUAeBGyrSY2SSqf6I3Udm-kfKbpzaS/view?usp=sharing",
        destaque: false,
        isVip: true
    },
         {
        id: 37,
        titulo: "'Havana' Billboard Women in Music",
        categoria: "Performances",
        data: "30 de novembro de 2017",
        capa: "https://media.gettyimages.com/id/883392474/photo/hollywood-ca-honoree-camila-cabello-performs-onstage-at-billboard-women-in-music-2017-at-the.jpg?s=612x612&w=0&k=20&c=h5oThpMCnMDN63WO08XGDhg0cmIzBxG1asTOlgL8nSk=",
        banner: "https://media.gettyimages.com/id/883391734/photo/hollywood-ca-honoree-camila-cabello-performs-onstage-at-billboard-women-in-music-2017-at-the.jpg?s=612x612&w=0&k=20&c=iy6aW6HCgw75zZLh5D3NihwmnvpelePkHMK7gHYtghw=",
        descricao: "Versão acústica e intimista em Hollywood marcando a noite em que recebeu o prêmio de Artista Revelação.",
        videoUrl: "https://drive.google.com/file/d/1j0zGTJV-89RlYj45s-uP9lteqgAIWGEQ/view?usp=sharing",
        destaque: false,
        isVip: false
    },
         {
        id: 38,
        titulo: " 'Havana' MTV Europe Music Awards",
        categoria: "Performances",
        data: "12 de novembro de 2017",
        capa: "https://media.gettyimages.com/id/873366400/photo/london-england-camila-cabello-performs-on-stage-during-the-mtv-emas-2017-held-at-the-sse-arena.jpg?s=612x612&w=0&k=20&c=tud_xO0-kBfc0ZUnKykewvxOwkG3o7d-0oKS926VKSA=",
        banner: "https://media.gettyimages.com/id/873366636/photo/london-england-camila-cabello-performs-on-stage-during-the-mtv-emas-2017-held-at-the-sse-arena.jpg?s=612x612&w=0&k=20&c=FRLvCsV6odnTg2YLN6vBGBjuR8LepOB_q3pTIjnkUq0=",
        descricao: "Apresentação icônica na The SSE Arena em que a cantora entregou um visual marcante de body vermelho em babados e dança dramática",
        videoUrl: "https://drive.google.com/file/d/1FlXuJb0idErLUeMEAEghpFPhJG6h8AHb/view?usp=sharing",
        destaque: false,
        isVip: false
    },
        {
        id: 39 ,
        titulo: "'Havana' LOS40 Music Awards",
        categoria: "Performances",
        data: "10 de novembro de 2017",
        capa: "https://media.gettyimages.com/id/873503030/photo/madrid-spain-camila-cabello-attends-40-principales-awards-2017-on-november-10-2017-in-madrid.jpg?s=612x612&w=0&k=20&c=V3rg6rZDXdcv1YMurA4AtQ_YKclowXMzFNO9EKGo4wQ=",
        banner: "",
        descricao: "",
        videoUrl: ".",
        destaque: false,
        isVip: true
    },
       {
        id:  40,
        titulo: "'Havana' Latin American Music Awards (Latin AMAs)",
        categoria: "Performances",
        data: " 26 de outubro de 2017",
        capa: "https://media.gettyimages.com/id/867050180/photo/hollywood-ca-camila-cabello-performs-onstage-during-the-2017-latin-american-music-awards-at.jpg?s=612x612&w=0&k=20&c=dQ79t4qT7DySpItaHIRV4VAxH8Y7WQcxXHblJ1uoCvA=",
        banner: "https://media.gettyimages.com/id/867190500/photo/2017-latin-american-music-awards-show-pictured-camila-cabello-performing-at-the-dolby-theatre.jpg?s=612x612&w=0&k=20&c=qe6LPSnskS-H1LzXVy3gv10x00eZ3_O9SzeAldt-UFc=",
        descricao: "Versão especial em Spanglish no Dolby Theatre em Hollywood que celebrou suas raízes cubanas com passos de salsa.",
        videoUrl: "https://drive.google.com/file/d/1PffQJoAzHtYomRI5-rHk4UNB8V8HoVcT/view?usp=sharing",
        destaque: false,
        isVip: false
    },    
        {
        id: 41,
        titulo: "'Say You Won't Let Go' BBC Radio 1’s Teen Awards ",
        categoria: "Performances",
        data: "22 de outubro de 2017",
        capa: "https://media.gettyimages.com/id/865050632/photo/london-england-camila-cabello-performs-at-the-bbc-radio-1-teen-awards-2017-at-wembley-arena-on.jpg?s=612x612&w=0&k=20&c=Wp5acKJWsLSIh7adcWeitK4377cb6K63HX_7DZTFEFM=",
        banner: "https://media.gettyimages.com/id/865047344/photo/london-england-james-arthur-and-camila-cabello-perform-on-stage-at-the-bbc-radio-1-teen-awards.jpg?s=612x612&w=0&k=20&c=NfSqP8Up8FhV_TlGF0wnBXOk1NTDCnCFbpkOVbWD7mE=",
        descricao: "Dueto surpresa e emocionante na Wembley Arena em Londres que uniu as vozes dos artistas em um arranjo acústico inesquecível",
        videoUrl: "https://drive.google.com/file/d/1ikMQRPb54AYcjfx4J6jKY47TEZ-YjXB2/view?usp=sharing",
        destaque: false,
        isVip: false
    },
        {
        id: 42,
        titulo: "'Havana'  BBC Radio 1’s Teen Awards ",
        categoria: "Performances",
        data: "22 de outubro de 2017",
        capa: "https://media.gettyimages.com/id/865050982/photo/london-england-camila-cabello-performs-at-the-bbc-radio-1-teen-awards-2017-at-wembley-arena-on.jpg?s=612x612&w=0&k=20&c=leO3H6aYjH0KHjyp5KqogMuwK6xgp1FTOFV4Qg6swmU=",
        banner: "https://media.gettyimages.com/id/865050608/photo/london-england-camila-cabello-performs-at-the-bbc-radio-1-teen-awards-2017-at-wembley-arena-on.jpg?s=612x612&w=0&k=20&c=QII7YgRtBNDQ625sfLPRfVShZtMQ48wVZfvxUYFFvmA=",
        descricao: "",
        videoUrl: "https://drive.google.com/file/d/1Pb_ML1A3TSxbN7sv20u-8U-Y5lfoicuJ/view?usp=sharing",
        destaque: false,
        isVip: false
    },
      {
        id:  43,
        titulo: "'Havana','Crying in the Club' e 'Bad Things' Today Show ",
        categoria: "Performances",
        data: "29 de setembro de 2017",
        capa: "https://media.gettyimages.com/id/855530056/pt/foto/new-york-ny-camila-cabello-performs-onstage-wearing-an-aclu-ribbon-on-nbcs-today-at-rockefeller.jpg?s=612x612&w=0&k=20&c=cdfb31XZBHnudHtkifHBGmD4u4pSKbJZSC_uE8D-J2A=",
        banner: "https://media.gettyimages.com/id/855541408/pt/foto/new-york-ny-camila-cabello-performs-onstage-showing-her-support-for-daca-while-wearing-an-aclu.jpg?s=612x612&w=0&k=20&c=7KzQPFf8hC-M0B7Vu7U05WUwxUDHaM4qm-LwPlvW8ts=",
        descricao: "Durante a performance de “Havana”, a cantora dedicou o momento aos jovens beneficiários do programa DACA (conhecidos como DREAMers) e fez um discurso em defesa de uma América inclusiva",
        videoUrl: "",
        destaque: false,
        isVip: true
    },
      {
        id: 44,
        titulo: "'Havana' The Tonight Show Starring Jimmy Fallon",
        categoria: "Performances",
        data: "25 de setembro de 2017",
        capa: "https://pmstudio.com/pmstudio/images/Camila-Cabello12.jpg",
        banner: "https://media.gettyimages.com/id/853852454/pt/foto/the-tonight-show-starring-jimmy-fallon-episode-0744-pictured-singer-camila-cabello-performs.jpg?s=612x612&w=0&k=20&c=BkaI3pEcd5i0dC2EMawAVma-sq_GSvKnMo8k7E8oiQE=",
        descricao: "Camila esteve no programa de Jimmy Fallon para cantar 'Havana' pela primeira vez na TV e conversou sobre a inspiração pessoal da música e a reação emocionada de sua avó.",
        videoUrl: "https://drive.google.com/file/d/1kqAX61gb3hgsvM8ZgkrfEuNvkQYAfdTa/view?usp=sharing",
        destaque: false,
        isVip: false
    },
      {
        id: 45,
        titulo: "'Crying in the Club' The Tonight Show Starring Jimmy Fallon",
        categoria: "Performances",
        data: "22 de junho de 2017",
        capa: "https://media.gettyimages.com/id/699981094/pt/foto/the-tonight-show-starring-jimmy-fallon-episode-0698-pictured-musical-guest-camila-cabello.jpg?s=612x612&w=0&k=20&c=L4ZRTDjGAdb6Y4J1jbeXO2ttyhQ_ovmPqlQJeYQTiUI=",
        banner: "https://media.gettyimages.com/id/699980704/pt/foto/the-tonight-show-starring-jimmy-fallon-episode-0698-pictured-musical-guest-camila-cabello.jpg?s=612x612&w=0&k=20&c=4kGl-9RZWJAdtkvv1Tg3AvOPImmwvbuEAHA5KfZRTAw=",
        descricao: "Camila Cabello apresentou o seu single solo de estreia no programa The Tonight Show Starring Jimmy Fallon",
        videoUrl: "",
        destaque: false,
        isVip: true
    },
     {
        id: 46,
        titulo: "'I Have Questions' e 'Crying in the Club' iHeartRadio MuchMusic Video Awards (MMVAs)",
        categoria: "Performances",
        data: "18 de junho de 2017",
        capa: "https://media.gettyimages.com/id/697460192/pt/foto/toronto-on-camila-cabello-performs-at-the-2017-iheartradio-muchmusic-video-awards-at-muchmusic.jpg?s=612x612&w=0&k=20&c=A0NXEB7PHzP5l6_cPZLaqTHYM-JagkR4nqcWlsR-Xdo=",
        banner: "https://media.gettyimages.com/id/697460474/pt/foto/toronto-on-camila-cabello-performs-at-the-2017-iheartradio-muchmusic-video-awards-at-muchmusic.jpg?s=612x612&w=0&k=20&c=OqKOMWvJhkVIOIwFF4Wd_9qWB8WpTG_QO_s5zJHAMks=",
        descricao: "A performance de Camila Cabello no iHeartRadio MuchMusic Video Awards (MMVAs) de 2017. Durante a noite, Camila também ganhou o prêmio de International New Artist Award (Artista Internacional Revelação)",
        videoUrl: "https://drive.google.com/file/d/1lDi6V-21dSwlakvVbKivZJzQTE0PUa2n/view?usp=sharing",
        destaque: false,
        isVip: false
    },

    {
        id: 47,
        titulo: "'Crying in the Club' Britain's Got Talent",
        categoria: "Performances",
        data: "31 de maio de 2017",
        capa: "https://celebmafia.com/wp-content/uploads/2017/06/camila-cabello-performs-at-britain-s-got-talent-in-london-05-30-2017-1.jpg",
        banner: "",
        descricao: "Fazendo sua estreia solo na parada britânica, ‘Crying in the Club’ estreou em 48º lugar no Official UK Charts",
        videoUrl: "https://drive.google.com/file/d/1SNS72AWVH6HI2CaNmv_WJy2_MoTW3f1M/view?usp=sharing",
        destaque: false,
        isVip: true
    },
    {
        id: 48,
        titulo: "'I Have Questions' e 'Crying in the Club' Billboard Music Awards",
        categoria: "Performances",
        data: "21 de maio de 2017",
        capa: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSXhBrazYHzt71N7PXDCgWSQTTleNmVQs1Zb6mzAnY0cA&s=10",
        banner: "https://www.billboard.com/wp-content/uploads/media/camila-cabello-bbmas-performance-a-2017-billboard-1548.jpg",
        descricao: "Camila Cabello fez sua primeira apresentação solo na televisão no Billboard Music Awards",
        videoUrl: "",
        destaque: false,
        isVip: true
    },
     {
        id: 49,
        titulo: "'Hey Ma' MTV Movie & TV Awards",
        categoria: "Performances",
        data: " 7 de maio de 2017",
        capa: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSvFrj0trYCW8xDekFNNK0MAo-nS6l8MXVuwEbBlPhRow&s=10",
        banner: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTmne6_8GR9RhuVMRbpKGT1f-En5M-g9q9kW4rCYVv8lA&s=10",
        descricao: "Camila Cabello, Pitbull e J Balvin se apresentaram juntos no palco cantando o hit “Hey Ma”, parte da trilha sonora do filme Velozes e Furiosos 8.",
        videoUrl: "",
        destaque: false,
        isVip: true
    },
   {
        id: 50,
        titulo: "'Bad Things' ACLU Benefit Concert ",
        categoria: "Performances",
        data: "3 de abril de 2017",
        capa: "https://media.gettyimages.com/id/664384568/photo/los-angeles-ca-camila-cabello-performs-during-zedd-presents-welcome-fundraising-concert.jpg?s=612x612&w=0&k=20&c=MqScnwtfn21uhq3hYtSvh-mW6i-WLq20c2DAZofOeQ0=",
        banner: "https://media.gettyimages.com/id/664471372/photo/los-angeles-ca-singers-machine-gun-kelly-and-camila-cabello-perform-onstage-during-the-welcome.jpg?s=612x612&w=0&k=20&c=eIs8efQ4jWeMdZ82cfHx4SpevFOOuJ4zJwyIexOYB2Y=",
        descricao: "Performance ao vivo do grande sucesso em parceria com Machine Gun Kelly.",
        videoUrl: "https://drive.google.com/file/d/1yNKMNI7_pxhtmfAFB8AiOo4UxlDlBs8o/view?usp=sharing",
        destaque: false,
        isVip: false
    },
    {
        id: 51,
        titulo: "'Man In The Mirror' ACLU Benefit Concert",
        categoria: "Performances",
        data: "3 de abril de 2017",
        capa: "https://media.gettyimages.com/id/664864660/photo/los-angeles-ca-singer-camila-cabello-performs-onstage-during-the-welcome-fundraising-concert.jpg?s=612x612&w=0&k=20&c=7NEn8BIIhEU3gzx6eSvU4QcyQf38TzePN8j4foAQPBs=",
        banner: "https://assets.teenvogue.com/photos/58e3c0799093dd2fbd6babe3/16:9/w_1920,c_limit/GettyImages-664471336.jpg",
        descricao: "Foi a primeira apresentação solo de Camila Cabello após sua saída do grupo Fifth Harmony, na qual ela brilhou cantando um cover de 'Man in the Mirror', clássico de Michael Jackson, acompanhada por uma banda completa e coro.",
        videoUrl: "",
        destaque: false,
        isVip: false
    },
      {
        id: 52,
        titulo: "'Bad Things' Nickelodeon Kids' Choice Awards",
        categoria: "Performances",
        data: " 11 de março de 2017",
        capa: "https://media.gettyimages.com/id/652257744/pt/foto/los-angeles-ca-singer-camila-cabello-and-rapper-machine-gun-kelly-perform-onstage-at.jpg?s=612x612&w=0&k=20&c=J0wxeuzRx0e-wldD_wqYVCTej4JOgNSyoID78N8Wy-w=",
        banner: "https://media.gettyimages.com/id/652234870/pt/foto/los-angeles-ca-singer-camila-cabello-and-rapper-machine-gun-kelly-perform-onstage-at.jpg?s=612x612&w=0&k=20&c=l1RasQeUSjEN3uclzdiUlx8i_oDPfOHtsw44dZr4vJU=",
        descricao: "",
        videoUrl: "https://drive.google.com/file/d/1PaZCg2O-eul3qXPhh7B_aMH_-X8TkxUc/view?usp=sharing ",
        destaque: false,
        isVip: true
    },
  {
        id: 53,
        titulo: "BBC Radio 1 Live Lounge",
        categoria: "Performances",
        data: " 31 de janeiro de 2017",
        capa: "",
        banner: "https://ichef.bbci.co.uk/images/ic/640x360/p04rf43v.jpg",
        descricao: "Eles tocaram uma versão acústica e stripped-down (simplificada/despojada) do hit em parceria, acompanhados por um quarteto de cordas e pela banda completa de MGK. Na época, o single alcançou a 4ª posição na Billboard Hot 100.",
        videoUrl: "https://drive.google.com/file/d/1FKz7J6a4G6U1iYWSbSldVGKtQK5kMSmY/view?usp=sharing",
        destaque: false,
        isVip: false
    },
   {
        id: 54,
        titulo: "'Bad Things' The Ellen DeGeneres Show",
        categoria: "Performances",
        data: " 30 de janeiro de 2017",
        capa: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSnHRCa_ycWh38quC3NQh--TD6OBqTIsmy6V2903Lg68g&s=10",
        banner: "https://www.hotnewhiphop.com/i/v1/765x430-cover-81-auto/cover/39/01/1485810139_4f6ea6773b19a5d7fed06904c01a5473.jpg",
        descricao: "Assista à performance de Bad Things por Machine Gun Kelly e Camila Cabello no The Ellen DeGeneres Show, registro inesquecível de 2017 que impulsionou o single rumo ao topo das paradas",
        videoUrl: " https://drive.google.com/file/d/1-PgZCK7UPUjWaDrs2JFVD33EEuiDmQDH/view?usp=sharing",
        destaque: false,
        isVip: false
    },
    {
        id: 55,
        titulo: "'I Know You Did Last Summer' The Ellen DeGeneres Show",
        categoria: "Performances",
        data: "16 de fevereiro de 2016",
        capa: "",
        banner: "",
        descricao: "",
        videoUrl: "https://drive.google.com/file/d/1nmtrIAiDJaUvJOA0Z0AygFfI55n60XAn/view?usp=sharing",
        destaque: false,
        isVip: false
    },   

    {
        id: 56,
        titulo: "'I Know What You Did Last Summer' The Tonight Show Starring Jimmy Fallon ",
        categoria: "Performances",
        data: "15 de fevereiro de 2016",
        capa: "",
        banner: "",
        descricao: "",
        videoUrl: "https://drive.google.com/file/d/1ZCcQbEBuDNVswZujLuOIgjYTXI-J2IiB/view?usp=sharing",
        destaque: false,
        isVip: true
    },   
      {
        id: 57,
        titulo: "'I Know What You Did Last Summer' People's Choice Awards",
        categoria: "Performances",
        data: "6 de janeiro de 2016",
        capa: "",
        banner: "",
        descricao: "",
        videoUrl: "https://player.mediadelivery.net/play/847871/5212be1f-0f9d-4e71-bd50-7f41b1224e23",
        destaque: false,
        isVip: false
    },   
    
      {
        id: 58,
        titulo: "",
        categoria: "Performances",
        data: "",
        capa: "",
        banner: "",
        descricao: "",
        videoUrl: "",
        destaque: false,
        isVip: false
    },   

  //Entrevistas//
   {
        id: 59 ,
        titulo: "Therapuss with Jake Shane",
        categoria: "Entrevistas",
        data: "9 de maio de 2024",
        capa: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQwadVkOPE_mexQ-ZY214yige0xM4FIy8HmuuDSboLmmw&s=10",
        banner: "",
        descricao: "",
        videoUrl: "https://drive.google.com/file/d/1y9jxtFd-O779W7qEM1gUiubhK7B0cGHu/view?usp=sharing",
        destaque: false,
        isVip: false
   },
  //Extras//
  {
        id: 60,
        titulo: "Rob Peace",
        categoria: "Vlogs",
        data: "",
        capa: "",
        banner: "",
        descricao: "",
        videoUrl: "",
        destaque: false,
        isVip: false
    },
  
  
      
  //Movies & Series//
        {
        id: 60,
        titulo: "Rob Peace",
        categoria: "Movies & Series",
        data: "",
        capa: "",
        banner: "",
        descricao: "",
        videoUrl: "",
        destaque: false,
        isVip: true
    },
      {
        id: 61 ,
        titulo: "Trolls 3",
        categoria: "Movies & Series",
        data: "",
        capa: "",
        banner: "",
        descricao: "",
        videoUrl: "",
        destaque: false,
        isVip: true
    },
      {
        id: 62,
        titulo: "Cinderela",
        categoria: "Movies & Series",
        data: "3 de setembro de 2021",
        capa: "",
        banner: "",
        descricao: "Cinderela (2021) é uma releitura musical moderna do conto de fadas clássico, estrelada por Camila Cabello e dirigida por Kay Cannon. Na trama, Ella (Cinderela) é uma jovem ambiciosa que sonha em ter seu próprio negócio como estilista e conquistar independência, mas vive sob o controle da madrasta Vivian e das meias-irmãs",
        videoUrl: "https://player.mediadelivery.net/play/848103/8a80e425-3c7f-4a40-9bb6-67ee74f5b551",
        destaque: false,
        isVip: true
    },
      {
        id: 63,
        titulo: "GODSPEED",
        categoria: "Movies & Series",
        data: "6 de setembro de 2024",
        capa: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQpAxHb_OWNZ-OPRFfw9SKV1KuGt999P0EEmPzjTeuWMw&s=10",
        banner: "",
        descricao: "Assista ao videoclipe oficial de GODSPEED de Camila Cabello, vídeo carregado de simbolismo e estética melancólica que encerra um dos capítulos mais visuais da cantora.",
        videoUrl: "https://drive.google.com/file/d/1m-HNqyd_pUOnYYy80WJB3k-UoRH9OgZe/view?usp=sharing",
        destaque: false,
        isVip: false
    },
        {
        id: 64,
        titulo: "Chanel No.5",
        categoria: "Movies & Series",
        data: " 24 de junho de 2024",
        capa: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQsb3R-UCZSErMApwYoAU1pAtesEZJZctO8i5FYFVepEg&s=10",
        banner: "",
        descricao: "Assista ao videoclipe oficial de Chanel No.5, produção minimalista e magnética que destaca uma performance de dança hipnotizante no universo estético do C,XOXO.",
        videoUrl: "https://drive.google.com/file/d/1gtiRSkLblwQPV55MvrIXIc8GYi9i8BBW/view?usp=sharing",
        destaque: false,
        isVip: false
    },
        {
        id: 65,
        titulo: "HE KNOWS",
        categoria: "Movies & Series",
        data: " 22 de maio de 2024",
        capa: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQW_uLijIbJtKw42OSKYqRG6DtBgfrjdd2lc_JgZHUGIg&s=10",
        banner: "",
        descricao: "Assista ao videoclipe oficial de HE KNOWS, produção vibrante e cheia de atitude que acompanha uma noite inesquecível de festa e sedução pelas ruas de Miami.",
        videoUrl: "https://drive.google.com/file/d/1D4QVShfvTPN9PEprYKuTykl9y0TmARgi/view?usp=sharing",
        destaque: false,
        isVip: false
    },
        {
        id:  66,
        titulo: "I LUV IT",
        categoria: "Movies & Series",
        data: "27 de março de 2024",
        capa: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRWZq840y2E8DGZh6yU5Z0-bdxkBs9Uh0sZFf2lbF0RaQ&s=10",
        banner: "",
        descricao: "Assista ao videoclipe oficial de I LUV IT, produção caótica, futurista e eletrizante que marca a transição ousada da cantora para a era C,XOXO.",
        videoUrl: "https://drive.google.com/file/d/1xd-SGvhSmsiXNHI8SW9z6BOTquOBWg8E/view?usp=sharing",
        destaque: false,
        isVip: false
    },
       {
        id: 67,
        titulo: "Ambulancia",
        categoria: "Movies & Series",
        data: "24 de janeiro de 2023",
        capa: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTA7nA9yuJXHeDvNZTJq_haxRa-BLUrYkCO8XAiFnp3Lg&s=10",
        banner: "",
        descricao: "Assista ao videoclipe oficial de Ambulancia, vídeo esteticamente único que marcou um dos grandes encontros da música latina em 2023.",
        videoUrl: "https://drive.google.com/file/d/1V7DKhRUPXCMcYteCgcBkmxcgS8PQovP3/view?usp=sharing",
        destaque: false,
        isVip: false
    },
        {
        id:  68,
        titulo: "Ku lo sa",
        categoria: "Movies & Series",
        data: "16 de dezembro de 2022",
        capa: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR8Rob2GiFWzoNTjcN3EcWgLPAgscOUMGKecJfTopN1Kg&s=10",
        banner: "",
        descricao: "Assista ao videoclipe oficial de Ku Lo Sa, colaboração irresistível que levou o grande hit global do afrobeat a uma nova dimensão.",
        videoUrl: "https://drive.google.com/file/d/1xTtMVg_4p8ogPC3DbrGM8U9E6xhWyile/view?usp=sharing",
        destaque: false,
        isVip: false
    },
       {
        id: 69 ,
        titulo: "Mon amour",
        categoria: "Movies & Series",
        data: "27 de julho de 2022",
        capa: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT9aq-wsJci8nbui6voNDombluPhTTpQRzp3ZwpRGyStw&s=10",
        banner: "",
        descricao: "Assista ao videoclipe oficial de Mon Amour, paródia hilaria e colorida que ironiza os clichês e dramas dos reality shows de namoro em uma villa de verão.",
        videoUrl: "https://drive.google.com/file/d/1jXu3cNMChHdQJSE3DZG51Wgveal2oS7t/view?usp=sharing",
        destaque: false,
        isVip: false
    },
        {
        id: 70,
        titulo: "Hasta los Dientes",
        categoria: "Movies & Series",
        data: "13 de maio de 202",
        capa: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRG0IaYs0YxKKKWOdw6JOWHqrCs-nfWEU2VWSBQpuqlBw&s=10",
        banner: "",
        descricao: "Assista ao videoclipe oficial de Hasta los Dientes, colaboração pop latina contagiante embalada por uma estética espacial única.",
        videoUrl: "https://drive.google.com/file/d/1W4miLbvFxAhsx6ebMgI6VtMyU8cQdq9p/view?usp=sharing",
        destaque: false,
        isVip: false
    },
         {
        id: 71,
        titulo: "Psychofreak",
        categoria: "Movies & Series",
        data: "8 de abril de 2022",
        capa: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQXONUMtrYwYauZTThA4pAFVV8jwkDfzNNdvjNupo_Cpw&s=10",
        banner: "",
        descricao: "Assista ao videoclipe oficial de Psychofreak, produção hipnotizante e surreal que explora temas de ansiedade e dissociação em um cenário com gravidade distorcida.",
        videoUrl: "https://drive.google.com/file/d/1wMBKyQZGw010j2SMDAqZZjq0r-o0D2KA/view?usp=sharing",
        destaque: false,
        isVip: false
    },
        {
        id: 72 ,
        titulo: "Bam Bam",
        categoria: "Movies & Series",
        data: "4 de março de 2022",
        capa: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTr7EyOrCQlHUpFr95VIs8NJWUPXTmJQ18sdlDKv91Ilw&s=10",
        banner: "",
        descricao: "Assista ao videoclipe oficial de Bam Bam, vídeo indicado ao Grammy que conquistou fãs no mundo inteiro com sua vibe festiva e alto astral.",
        videoUrl: "https://drive.google.com/file/d/16DlQdRzHArY_k25QPR2V091xJPkrO96B/view?usp=sharing",
        destaque: false,
        isVip: false
    },
      {
        id: 72 ,
        titulo: "'I'll Be Home For Christmas' White House:Spirit of yhe Season",
        categoria: "Movies & Series",
        data: "21 de dezembro de 2021.",
        capa: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTGb2wso5s2-u07oV1xoZCvU6onmN6SK49n0byCb-sRMQ&s=10",
        banner: "",
        descricao: "Assista à performance oficial de I'll Be Home For Christmas por Camila Cabello na Casa Branca, apresentação marcante para o especial Spirit of the Season acompanhada por um talentoso grupo mariachi.",
        videoUrl: " https://drive.google.com/file/d/1fs3n57N73Ts9DBV1JpdOZPopPPkGjTcz/view?usp=sharing",
        destaque: false,
        isVip: false
    },
       {
        id: 73,
        titulo: "'I'll Be Home For Christmas' Michael Bublé's Christmas in the City",
        categoria: "Movies & Series",
        data: "6 de dez. de 2021",
        capa: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ_20ARKLXMFBM9jVwRV1Czr1yZdhZTf_i1JTLh1uDF-g&s=10",
        banner: "",
        descricao: "Assista à performance especial de I'll Be Home For Christmas de Michael Bublé com Camila Cabello, dueto acolhedor e sofisticado gravado para o especial de fim de ano em Nova York.",
        videoUrl: "https://drive.google.com/file/d/1KSuXJgbHOSmqHsSbKkNzvF6i13ccfxyq/view?usp=sharing ",
        destaque: false,
        isVip: false
    },

        {
        id: 74 ,
        titulo: "Million to One",
        categoria: "Movies & Series",
        data: " 31 de agosto de 2021",
        capa: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ0Qmdg0Zk75Cl8WWYyrKCG-R_fpVY0H0IlifLFse68rg&s=10",
        banner: "",
        descricao: "Assista ao videoclipe oficial de Million to One, hino de força e determinação que traz cenas marcantes da cantora no papel principal do filme Cinderella.",
        videoUrl: "https://drive.google.com/file/d/1xUi5bdIiDPxaKSwgcDwXCRHVXolBJuba/view?usp=sharing",
        destaque: false,
        isVip: false
    },
        {
        id: 75 ,
        titulo: "Don't Go Yet",
        categoria: "Movies & Series",
        data: " 23 de julho de 2021",
        capa: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSO8k-IIUr4tb4CU-7Bhm8HEQyBDyfTx94SEwBSiTVtJQ&s=10",
        banner: "",
        descricao: "Assista ao videoclipe oficial de Don't Go Yeto, vídeo aclamado que deu a largada na era FAMILIA com uma celebração calorosa das raízes culturais da cantora.",
        videoUrl: "https://drive.google.com/file/d/1ySvWCArnS-f5aFY1HZPvTd8g2dqZvN_X/view?usp=sharing",
        destaque: false,
        isVip: false
    },
       {
        id:  76,
        titulo: "First Man",
        categoria: "Movies & Series",
        data:  "21 de junho de 2020",
        capa: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRgmQ_zCPsx0YX0bu-v2U85HkY-bi23Isc2BLw8Zvvg7g&s=10",
        banner: "",
        descricao: "Assista ao videoclipe oficial de First Man, clipe comovente e intimista que abre o arquivo de memórias de família para homenagear o primeiro grande amor de sua vida.",
        videoUrl: "https://drive.google.com/file/d/1t47WZsSRJ0jMvdazqETYfE1a3gAeDv0b/view?usp=sharing",
        destaque: false,
        isVip: false
    },
       {
        id: 77 ,
        titulo: "My Oh My",
        categoria: "Movies & Series",
        data: "12 de fevereiro de 2020",
        capa: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT3DqG7xiy9ezr9LhYUGDSJJ2a9b8SYTaLP2yjowBh1Yg&s=10",
        banner: "",
        descricao: "Assista ao videoclipe oficial de My Oh My, superprodução ambientada na era de ouro de Hollywood que acompanha uma atriz de cinema mudo em busca de papéis mais ousados.",
        videoUrl: "https://drive.google.com/file/d/1IedmW_ZK6_4bDnLSptPFvRctuXoOG0MG/view?usp=sharing",
        destaque: false,
        isVip: false
    },
       {
        id: 78 ,
        titulo: "Rockin' Around the Christmas Tree",
        categoria: "Movies & Series",
        data: "29 de novembro de 2019",
        capa: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRxzA7GVXN3kJx4mnuVMgJoQ-KGNlLxCPRnBj2H3zEr3g&s",
        banner: "",
        descricao: "Assista à performance oficial de Rockin' Around the Christmas Tree de Kacey Musgraves com Camila Cabello, dueto natalino contagiante que uniu duas grandes vozes do pop e do country.",
        videoUrl: "https://drive.google.com/file/d/1f_90_IP3qDKKdVJxOMNWDIsRMZKkQeVF/view?usp=sharing",
        destaque: false,
        isVip: false
    },
      {
        id: 79 ,
        titulo: "Living Proof",
        categoria: "Movies & Series",
        data: "24 de novembro de 2019",
        capa: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR9nbwLtdhagnX2BTPfLVVYYc3Xns0c9jj8QCT9Ga7fSw&s=10",
        banner: "",
        descricao: "Assista ao videoclipe oficial de Living Proof, produção etérea e poética inspirada em elementos mitológicos e telas renascentistas.",
        videoUrl: "https://drive.google.com/file/d/1RohKz6KTPD9KMvRBdTuE0Ch-5OmmG_Fz/view?usp=sharing",
        destaque: false,
        isVip: false
    },
     {
        id: 80,
        titulo: "South of the Border",
        categoria: "Movies & Series",
        data: "4 de outubro de 2019",
        capa: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ0YVBWXGG1bYtkwYOSvSXQS88cFLybAFcufc3lo7H7KQ&s=10",
        banner: "",
        descricao: "Assista ao videoclipe oficial de South of the Border, curta-metragem divertido no estilo filme de espionagem repleto de reviravoltas, perseguições e um valioso colar em jogo.",
        videoUrl: "https://drive.google.com/file/d/1WCQb-W5FP_7GAqLgpxOvgq78AANL-fS4/view?usp=sharing",
        destaque: false,
        isVip: false
    },
      {
        id: 81 ,
        titulo: "Liar",
        categoria: "Movies & Series",
        data: "12 de setembro de 2019",
        capa: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQpqlxFbYu2rFYVQUL3vm1muV1ArI1DK-BF6yfiYvPu5g&s=10",
        banner: "",
        descricao: "Assista ao videoclipe oficial de Liar, curta-metragem divertido e surrealista onde a cantora fica presa em um ciclo hilário de pesadelos cada vez que tenta negar seus sentimentos",
        videoUrl: "https://drive.google.com/file/d/1jqffr0HUzeC295U8sKK2J4lTjJhY-G2E/view?usp=sharing",
        destaque: false,
        isVip: false
    },
     {
        id: 82,
        titulo: "Shameless",
        categoria: "Movies & Series",
        data: " de setembro de 2019",
        capa: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQTZ4YgBVVroFcSvx-bM_yeDk-oZUJJuBzaR4sbdMX_ZA&s=10",
        banner: "",
        descricao: "Assista ao videoclipe oficial de Shameless, lançamento eletrizante que deu o pontapé inicial na era Romance com visuais marcantes e muita intensidade.",
        videoUrl: "https://drive.google.com/file/d/15ytl5wpXC_bujckjBJIiid5Rc7bwXgHf/view?usp=sharing",
        destaque: false,
        isVip: false
    },
     {
        id: 83,
        titulo: "Find U Again",
        categoria: "Movies & Series",
        data: "9 de julho de 2019",
        capa: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSyMN_1VZq8WxMUzwYytBd-phQ0xOiBo3LwEk9Wr-kuyA&s=10",
        banner: "",
        descricao: "Assista ao videoclipe oficial de Find U Again, produção estilizada no estilo neo-noir que traz a cantora disfarçada em um clube noturno fugindo de caçadores de recompensa.",
        videoUrl: "https://drive.google.com/file/d/1LTUcTybupleVNCNXqwXIIk9ijV7s0Etx/view?usp=sharing",
        destaque: false,
        isVip: false
    },
       {
        id: 84,
        titulo: "Señorita",
        categoria: "Movies & Series",
        data: "21 de junho de 2019",
        capa: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSJeNPgjNHHlXiaebjJ8hiokJlHM_HNfhcu-SyXQoU41g&s=10",
        banner: "",
        descricao: "Assista ao videoclipe oficial de Señorita, vídeo icônico premiado no MTV VMA que se tornou uma das produções mais marcantes da videografia pop recente.",
        videoUrl:   "https://drive.google.com/file/d/1NCUjMCsL04n3PNGgEd-wYVGiGgGDE-Ct/view?usp=sharing",
        destaque: false,
        isVip: false
    },
      {
        id: 85,
        titulo: "Mi Persona Favorita",
        categoria: "Movies & Series",
        data: " 28 de março de 2019",
        capa: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRBytcX_E3x4WtvyKqdgpHZx4Y11ZPDic0t1LaFRuIb0g&s=10",
        banner: "",
        descricao: "Assista ao videoclipe oficial de Mi Persona Favorita, colaboração inesquecível e premiada no Latin GRAMMY que homenageia as conexões reais da vida.",
        videoUrl: "https://drive.google.com/file/d/1egfwRzdfSzonR8T8zsVh0sJjBgbxqqUL/view?usp=sharing",
        destaque: false,
        isVip: false
    },
     {
        id:  86,
        titulo: "Consequences",
        categoria: "Movies & Series",
        data: "10 de outubro de 2018",
        capa: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQOLl-sJmhWKhMdT6_wuZO-N06wiTkR1vBAH1cbzTJYPg&s=10",
        banner: "",
        descricao: "Assista ao videoclipe oficial de Consequences (orchestral), vídeo cinematográfico aclamado pela crítica que entregou uma das interpretações mais vulneráveis da videografia da cantora.",
        videoUrl: "https://drive.google.com/file/d/1HKH5_a0PFoUD0oKQqvzl8Qr74ltJpEsy/view?usp=sharing",
        destaque: false,
        isVip: false
    },
      {
        id: 87,
        titulo: "Beautiful",
        categoria: "Movies & Series",
        data: " 15 de outubro de 2018",
        capa: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQmb_u6Yp2tuhlsDEQD1EY3bqguoMoiIwLPY2FghiZFsg&s=10",
        banner: "",
        descricao: "Assista ao videoclipe oficial de Beautiful de Bazzi, vídeo elegante e atemporal que entregou um dos visuais mais encantadores da videografia da cantora em 2018.",
        videoUrl: "https://drive.google.com/file/d/1rnoy-bI0tOa8_dJmyX_StmZqPZmEkglb/view?usp=sharing",
        destaque: false,
        isVip: false
    },
     {
        id: 88,
        titulo: "Never Be the Same",
        categoria: "Movies & Series",
        data: "8 de março de 2018.",
        capa: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQXaPNCgQMKo37N0Lfnic_TqSzpdL7LnMjaN35-QiPc6A&s=10",
        banner: "",
        descricao: "Assista ao videoclipe oficial de Never Be the Same, visual marcante e apaixonante do álbum CAMILA que consolidou o estilo conceitual da cantora.",
        videoUrl: "https://drive.google.com/file/d/1Mut5JXLaQY4-ly7XTZvGytZSzkMTYzOn/view?usp=sharing",
        destaque: false,
        isVip: false
    },
     {
        id:  89,
        titulo: "Almost Like Praying",
        categoria: "Movies & Series",
        data: "6 de outubro de 2017",
        capa: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ1wKPMzKXh-kg7r2BEQ7XtBRcs_PA9a32JRWGReriFaA&s=10",
        banner: "",
        descricao: "Assista ao videoclipe oficial de Almost Like Praying de Lin-Manuel Miranda e artistas pela ajuda a Porto Rico, projeto emocionante que reúne Camila Cabello e grandes nomes da música em uma homenagem cheia de esperança.",
        videoUrl: "https://drive.google.com/file/d/1QMH0NtsFPC9wQu2sNPiPnz9ZWptMSrJ8/view?usp=sharing",
        destaque: false,
        isVip: false
    },
    {
        id: 90 ,
        titulo: "Havana",
        categoria: "Movies & Series",
        data: "24 de outubro de 2017",
        capa: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSztPE9Ph-FAPUq0NdPA2vr-Klc1ygs5UDD5A0OKNrBOQ&s=10",
        banner: "",
        descricao: "Assista ao videoclipe oficial de Havana de Camila Cabello com Young Thug, maior fenômeno de sua videografia que conquistou bilhões de visualizações e o prêmio de Clipe do Ano no MTV VMA.",
        videoUrl: "https://drive.google.com/file/d/13Hwh5aj8zWPyqEQFY6NPX11_2Z6LVSvA/view?usp=sharing",
        destaque: false,
        isVip: false
    },
      {
        id:  91,
        titulo: "Know No Better",
        categoria: "Movies & Series",
        data: "11 de julho de 2017",
        capa: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSa7locrRYaRTzE7SOo8pW2mKWnrs5_GZzfB1ypQeW7qw&s=10",
        banner: "",
        descricao: "Assista ao videoclipe oficial de Know No Better, produção contagiante que acompanha os sonhos de um jovem dançarino em meio a coreografias dinâmicas e muita energia.",
        videoUrl: "https://drive.google.com/file/d/1xuuPT9LohX1_tLTXM4uexfrDaDSeR858/view?usp=sharing",
        destaque: false,
        isVip: false
    },
     {
        id:  92,
        titulo: "Crying in the Club",
        categoria: "Movies & Series",
        data: "19 de maio de 2017",
        capa: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQhHcOG1n5FTFL_At4d-NZ5w2PMSTuzp006Olc7YSJ2iw&s=10",
        banner: "",
        descricao: "Assista ao videoclipe oficial de Crying in the Club de Camila Cabello, marco histórico que deu o pontapé inicial em sua carreira solo com vocais poderosos e um conceito visual marcante.",
        videoUrl: "https://drive.google.com/file/d/1fOofkszWD3nW-h8L8CMGc9NbS8MYDZOa/view?usp=sharing",
        destaque: false,
        isVip: false
    },
      {
        id: 93,
        titulo: "Hey Ma",
        categoria: "Movies & Series",
        data: "10 de março de 2017",
        capa: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSqQ6DVmnHMfxbcnRgXTqQ_hetMUE2PXfgU2o8tQVNGeg&s=10",
        banner: "",
        descricao: "Assista ao videoclipe oficial de Hey Ma, produção vibrante gravada nas ruas de Havana que celebra a cultura latina como tema do filme Velozes & Furiosos 8.",
        videoUrl: "https://drive.google.com/file/d/1cmmePmZO5WgCeCY-PocE8ESbMuYkTKvC/view?usp=sharing",
        destaque: false,
        isVip: false
    },
     {
        id: 94 ,
        titulo: "Bad Things",
        categoria: "Movies & Series",
        data: "1 de dezembro de 2016",
        capa: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSgK8-nXSL9oDA972EG9_dX8KuVGLQilZf_ODAiGz35ow&s=10",
        banner: "",
        descricao: "Assista ao videoclipe oficial de Bad Things, grande marco na transição solo da cantora que dominou as paradas mundiais com uma estética marcante.",
        videoUrl: "https://drive.google.com/file/d/11CBbMUhIKpSFkGdtu7ClGL7c_h9MW6l4/view?usp=sharing",
        destaque: false,
        isVip: false
    },
     {
        id: 95,
        titulo: "I Know What You Did Last Summer",
        categoria: "Movies & Series",
        data: "20 de novembro de 2015",
        capa: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSOmOEhxTpHjDELPBhCTKcAdNpVpbbYGQB-oM_aZL9AjA&s=10",
        banner: "",
        descricao: "Assista ao videoclipe oficial de I Know What You Did Last Summer, vídeo que conquistou as paradas mundiais e entregou um dos momentos visuais mais aclamados de 2015.",
        videoUrl: "https://drive.google.com/file/d/1E76a237tWJU6gl16pOKXZRFCe7lXAHGW/view?usp=sharing",
        destaque: false,
        isVip: false
    },
        {
        id: 96,
        titulo: "That's My Girl",
        categoria: "Movies & Series",
        data: "19 de setembro de 2016",
        capa: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ48pyhXSDDKV2ZylxKM1wxmIRRx2TvO9WfnUvCb5rE8g&s=10",
        banner: "",
        descricao: "Assista ao videoclipe oficial de That's My Girl, hino de coragem que marcou a reta final da formação original do grupo com um conceito visual cinematográfico.",
        videoUrl: "https://drive.google.com/file/d/1D8GdIpb4jPyovsLeBSTrMKGNlQ8k1S0e/view?usp=sharing",
        destaque: false,
        isVip: false
    },
      {
        id: 97,
        titulo: "All in My Head (Flex)",
        categoria: "Movies & Series",
        data: "23 de junho de 2016",
        capa: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQxnPOOssB9LReiJpV9mfwFe9tqNt_fnYPcztB2q_Rv1Q&s=10",
        banner: "",
        descricao: "Assista ao videoclipe oficial de All in My Head (Flex), produção solar e vibrante marcada por rochas à beira-mar, figurinos praianos estilosos e uma atmosfera praiana inesquecível.",
        videoUrl: "https://drive.google.com/file/d/1E6qzCrY-BwYGAIN7RvNadOFudN__KHdW/view?usp=sharing",
        destaque: false,
        isVip: false
    },
     {
        id: 98,
        titulo: "Work from Home",
        categoria: "Movies & Series",
        data: "26 de fevereiro de 2016",
        capa: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQnm7ujX2bQf0nYRzzypoM3hPUjUy8wjdKOMJYSGpP1jg&s=10",
        banner: "",
        descricao: "Assista ao videoclipe oficial de Work from Home, produção histórica e sensual que conquistou bilhões de visualizações ao transformar ferramentas de construção e retroescavadeiras em um cenário pop inesquecível.",
        videoUrl: "https://drive.google.com/file/d/1wmhDDHfQt-e1WykHIVSJoSOGvY3UAKPd/view?usp=sharing",
        destaque: false,
        isVip: false
    },
      {
        id: 99,
        titulo: "I'm in Love with a Monster",
        categoria: "Movies & Series",
        data: "27 de agosto de 2015",
        capa: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSZrEQuyNhyA7S5yAY0OIQyPacvZ6uyE8oYVs21kSF9aQ&s=10",
        banner: "",
        descricao: "Assista ao videoclipe oficial de I'm in Love with a Monster, produção divertida e vintage inspirada nos anos 1940 que integra a trilha sonora oficial do filme Hotel Transilvânia 2",
        videoUrl: "https://drive.google.com/file/d/10dieQJr_zAlL_Ww5mqhoLAb5BVqKQGwM/view?usp=sharing",
        destaque: false,
        isVip: false
    },
     {
        id: 100 ,
        titulo: "Worth It",
        categoria: "Movies & Series",
        data: " 28 de março de 2015.",
        capa: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQD4MeKeWEpaz4CBhYyw63FLZcUQHe6c2-IgFpxYhqECg&s=10",
        banner: "",
        descricao: "Assista ao videoclipe oficial de Worth It, vídeo que marcou uma virada histórica na videografia da cantora e consagrou um dos maiores hinos pop da década.",
        videoUrl: "https://drive.google.com/file/d/1Ksru6qGX3m72cxZy6AjzFHlUl376l_yG/view?usp=sharing",
        destaque: false,
        isVip: false
    },
      {
        id: 101 ,
        titulo: "All I Want for Christmas Is You",
        categoria: "Movies & Series",
        data: "3 de dezembro de 2014.",
        capa: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTKCsbMs86BIe3FmvvGjPZbigt6e-kOSQJQea8SCbhwKQ&s=10",
        banner: "",
        descricao: "Assista ao videoclipe oficial de All I Want for Christmas Is You, vídeo especial que marcou o repertório comemorativo da cantora e entregou um momento visual inesquecível para os fãs.",
        videoUrl: "https://drive.google.com/file/d/1xihww1qWvK14Le0nHRWquJeXsxw66R2k/view?usp=sharing",
        destaque: false,
        isVip: false
    },
     {
        id: 102,
        titulo: "Sledgehammer",
        categoria: "Movies & Series",
        data: "25 de novembro de 2014.",
        capa: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQdeIifN3OSn7o2KJPF7-vjqXNRMz2QUO5Dj7o4DLJZlw&s=10",
        banner: "",
        descricao: "Assista ao videoclipe oficial de Sledgehammer, vídeo que marcou uma das fases mais aclamadas da videografia do grupo e entregou momentos visuais inesquecíveis.",
        videoUrl: "https://drive.google.com/file/d/1jXc2vpFShb-XNJYVl5YHbEmLF8iP_zK5/view?usp=sharing",
        destaque: false,
        isVip: false
    },
        {
        id: 103,
        titulo: "BO$$",
        categoria: "Movies & Series",
        data: "8 de julho de 2014.",
        capa: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRzf3lVoY8HTDF8-Xp_5ddGwMUQRKsF-w2BGD7UmMRtuA&s=10",
        banner: "",
        descricao: "Assista ao videoclipe oficial de BO$$, produção estilizada e poderosa que consagrou um dos hinos de empoderamento mais icônicos do pop dos anos 2010.",
        videoUrl: "https://drive.google.com/file/d/1tbHUEZ1Srti8CZIBknHJzOlQwEmRed8M/view?usp=sharing",
        destaque: false,
        isVip: false
    },
      {
        id: 104,
        titulo: "Me & My Girls",
        categoria: "Movies & Series",
        data: "24 de agosto de 2013",
        capa: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTvgCsjOppRDwROc8b1UI7uK02mKtHEUIF2UHVRF06m-w&s=10",
        banner: "",
        descricao: "Assista ao videoclipe oficial de Me & My Girls, vídeo que marcou os primeiros passos da videografia da cantora e entregou um dos momentos mais marcantes da era de estreia.",
        videoUrl: "https://drive.google.com/file/d/1IedmW_ZK6_4bDnLSptPFvRctuXoOG0MG/view?usp=sharing",
        destaque: false,
        isVip: false
    },
     {
        id: 105,
        titulo: "Miss Movin' On",
        categoria: "Movies & Series",
        data: "15 de julho de 2013",
        capa: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRxhjnpVp_CcB-MtTfzmAyllsBqqA2FUjGGvW3ZvmNWAw&s=10",
        banner: "",
        descricao: "Assista ao videoclipe oficial de Miss Movin' On, marco inicial da videografia de Camila Cabello que traz o grupo em um parque de diversões superando desilusões amorosas com um visual vibrante dos anos 2010.",
        videoUrl: "https://drive.google.com/file/d/1WZ8tipgRf_J0dYnSNoDfpOvN93ZUxriH/view?usp=sharing",
        destaque: false,
        isVip: false
    },
      {
        id:  106,
        titulo: "",
        categoria: "Movies & Series",
        data: "",
        capa: "",
        banner: "",
        descricao: "",
        videoUrl: "",
        destaque: false
    },
      
  
];
let videoDestaqueAtual = null;

document.addEventListener("DOMContentLoaded", () => {
    configurarDestaque();
    carregarVideos(listaDeVideos);
    verificarSessaoUsuario();
    iniciarEscutaChat();
});

function converterImagemDrive(url) {
    if (!url) return "https://via.placeholder.com/300x450/222/fff?text=Sem+Capa";
    if (url.includes("drive.google.com")) {
        const match = url.match(/\/d\/([a-zA-Z0-9_-]+)/);
        if (match && match[1]) {
            return `https://lh3.googleusercontent.com/d/${match[1]}`;
        }
    }
    return url;
}

function converterParaEmbedDrive(url) {
    if (!url) return "";
    const limpa = url.trim();
    const match = limpa.match(/\/d\/([a-zA-Z0-9_-]+)/);
    if (match && match[1]) {
        return `https://drive.google.com/file/d/${match[1]}/preview`;
    }
    return limpa.replace(/\/view(\?.*)?$/, "/preview").replace(/\/edit(\?.*)?$/, "/preview");
}


function configurarDestaque() {
    const destaque = listaDeVideos.find(v => v.destaque) || listaDeVideos[0];
    if (!destaque) return;
    videoDestaqueAtual = destaque;

    const imagemBanner = converterImagemDrive(destaque.banner || destaque.capa);
    document.getElementById("heroBanner").style.backgroundImage = `url('${imagemBanner}')`;
    document.getElementById("heroTitle").innerText = destaque.titulo || "";
    document.getElementById("heroDesc").innerText = destaque.descricao || "";
    document.getElementById("heroBadge").innerText = destaque.categoria || "EM DESTAQUE";
    atualizarBotaoHeroLista();
}

function obterMinhaLista() {
    try {
        const salvo = JSON.parse(localStorage.getItem("camilatv_minha_lista"));
        return Array.isArray(salvo) ? salvo : [];
    } catch {
        return [];
    }
}

function salvarMinhaLista(ids) {
    localStorage.setItem("camilatv_minha_lista", JSON.stringify(ids));
    if (typeof auth !== "undefined" && auth.currentUser && typeof db !== "undefined") {
        db.ref(`users/${auth.currentUser.uid}/minhaLista`).set(ids).catch(() => {});
    }
}

function estaNaMinhaLista(videoId) {
    return obterMinhaLista().includes(videoId);
}

function toggleMinhaLista(video, event) {
    if (event) event.stopPropagation();
    if (!video || video.id === undefined) return;

    const lista = obterMinhaLista();
    const idx = lista.indexOf(video.id);

    if (idx >= 0) {
        lista.splice(idx, 1);
    } else {
        lista.unshift(video.id);
    }

    salvarMinhaLista(lista);
    atualizarBotaoHeroLista();
    carregarVideos(listaDeVideos);
}

function toggleMinhaListaHero() {
    if (!videoDestaqueAtual) return;
    toggleMinhaLista(videoDestaqueAtual);
}

function atualizarBotaoHeroLista() {
    const btn = document.getElementById("heroListaBtn");
    if (!btn || !videoDestaqueAtual) return;
    const salvo = estaNaMinhaLista(videoDestaqueAtual.id);
    btn.textContent = salvo ? "✓ Na Minha Lista" : "+ Minha Lista";
    btn.classList.toggle("in-list", salvo);
}

function criarCardVideo(video) {
    const card = document.createElement("div");
    card.classList.add("card");
    card.onclick = () => abrirVideo(video);

    const imagemCapa = converterImagemDrive(video.capa);
    const salvo = estaNaMinhaLista(video.id);
    const seloVipHtml = video.isVip
        ? `<span style="position: absolute; top: 8px; right: 8px; background: #facc15; color: #000; font-size: 0.7rem; font-weight: bold; padding: 2px 8px; border-radius: 4px; z-index: 2;">VIP 👑</span>`
        : "";

    card.innerHTML = `
        <button type="button" class="card-btn-lista ${salvo ? "saved" : ""}" title="${salvo ? "Remover da Minha Lista" : "Adicionar à Minha Lista"}">${salvo ? "✓ Lista" : "+ Lista"}</button>
        ${seloVipHtml}
        <img src="${imagemCapa}" alt="${video.titulo}">
        <div class="card-info">
            <div class="card-title">${video.titulo}</div>
            <div class="card-category">${video.categoria}</div>
        </div>
    `;

    const btnLista = card.querySelector(".card-btn-lista");
    if (btnLista) {
        btnLista.onclick = (e) => toggleMinhaLista(video, e);
    }
    return card;
}

function carregarVideos(videos) {
    const videoGrid = document.getElementById("videoGrid");
    const sectionTitle = document.getElementById("sectionTitle");
    if (!videoGrid) return;

    atualizarBotaoHeroLista();
    videoGrid.innerHTML = "";
    const videosValidos = videos.filter(v => v && v.titulo);

    if (videosValidos.length === 0) {
        videoGrid.className = "video-grid";
        if (sectionTitle) sectionTitle.style.display = "block";
        videoGrid.innerHTML = "<p style='color: #888;'>Nenhum vídeo encontrado.</p>";
        return;
    }

    const inputBusca = document.getElementById("searchInput");
    const estaBuscando = inputBusca && inputBusca.value.trim().length > 0;

    if (estaBuscando) {
        videoGrid.className = "video-grid";
        if (sectionTitle) sectionTitle.style.display = "block";
        videosValidos.forEach(video => videoGrid.appendChild(criarCardVideo(video)));
        return;
    }

    videoGrid.className = "categories-rows-wrapper";
    if (sectionTitle) sectionTitle.style.display = "none";

    const idsMinhaLista = obterMinhaLista();
    const videosMinhaLista = idsMinhaLista
        .map(id => listaDeVideos.find(v => v && v.id === id && v.titulo))
        .filter(Boolean);

    if (videosMinhaLista.length > 0) {
        const rowSection = document.createElement("div");
        rowSection.className = "category-row-section";

        const tituloFileira = document.createElement("h3");
        tituloFileira.className = "category-row-title";
        tituloFileira.innerText = "Minha Lista";

        const rowTrack = document.createElement("div");
        rowTrack.className = "category-row-track";
        videosMinhaLista.forEach(video => rowTrack.appendChild(criarCardVideo(video)));

        rowSection.appendChild(tituloFileira);
        rowSection.appendChild(rowTrack);
        videoGrid.appendChild(rowSection);
    }

    const ordemCategorias = ["Shows", "Performances", "Entrevistas", "Movies & Series", "Extras"];
    const grupos = {};

    videosValidos.forEach(video => {
        let cat = (video.categoria || "Extras").trim();
        if (cat.toLowerCase() === "vlogs") cat = "Extras";
        if (!grupos[cat]) grupos[cat] = [];
        grupos[cat].push(video);
    });

    Object.keys(grupos).forEach(cat => {
        if (!ordemCategorias.includes(cat)) ordemCategorias.push(cat);
    });

    ordemCategorias.forEach(categoria => {
        const lista = grupos[categoria];
        if (!lista || lista.length === 0) return;

        const rowSection = document.createElement("div");
        rowSection.className = "category-row-section";

        const tituloFileira = document.createElement("h3");
        tituloFileira.className = "category-row-title";
        tituloFileira.innerText = categoria;

        const rowTrack = document.createElement("div");
        rowTrack.className = "category-row-track";
        lista.forEach(video => rowTrack.appendChild(criarCardVideo(video)));

        rowSection.appendChild(tituloFileira);
        rowSection.appendChild(rowTrack);
        videoGrid.appendChild(rowSection);
    });
}

function filtrarCategoria(cat, btn) {
    document.querySelectorAll(".cat-btn").forEach(b => b.classList.remove("active"));
    if (btn) btn.classList.add("active");

    const title = document.getElementById("sectionTitle");
    title.innerText = cat === "todos" ? "Todos os Conteúdos" : cat;

    if (cat === "todos") {
        carregarVideos(listaDeVideos);
    } else {
        const filtrados = listaDeVideos.filter(v =>
            v && v.categoria && v.categoria.trim().toLowerCase() === cat.trim().toLowerCase()
        );
        carregarVideos(filtrados);
    }
}

function filtrarPorBusca() {
    const inputBusca = document.getElementById("searchInput");
    const termo = inputBusca.value.trim().toLowerCase();

    if (termo === "/admin" || termo === "#admin") {
        inputBusca.value = "";
        carregarVideos(listaDeVideos);
        abrirPainelAdmin();
        return;
    }

    const filtrados = listaDeVideos.filter(v =>
        v && v.titulo && (
            v.titulo.toLowerCase().includes(termo) ||
            (v.categoria && v.categoria.toLowerCase().includes(termo))
        )
    );
    carregarVideos(filtrados);
}

function abrirVideo(video) {
    const usuarioLogado = JSON.parse(localStorage.getItem("usuarioLogado"));

    if (video.isVip) {
        if (!usuarioLogado) {
            alert("Este é um conteúdo exclusivo VIP. Faça login ou cadastre-se para continuar!");
            abrirAuthModal();
            return;
        }

        if (usuarioLogado.plano !== "VIP") {
            abrirVipModal(video);
            return;
        }
    } else {
        if (!usuarioLogado) {
            alert("Você precisa fazer login ou se cadastrar para assistir aos vídeos!");
            abrirAuthModal();
            return;
        }
    }

    const modal = document.getElementById("videoModal");
    const container = document.getElementById("videoContainer");

    const title = document.getElementById("modalVideoTitle");
    const category = document.getElementById("modalVideoCategory");
    const date = document.getElementById("modalVideoDate");
    const desc = document.getElementById("modalVideoDesc");

    title.innerText = video.titulo || "Sem Título";
    category.innerText = video.categoria || "Geral";
    date.innerText = video.data || "2025";
    desc.innerText = video.descricao || "Nenhuma descrição disponível.";

    // Valida o endereço antes de criar o player.
    let endereco;
    try {
        const url = String(video.videoUrl || "").trim();
        if (!url) throw new Error("Endereço de vídeo vazio.");
        endereco = new URL(url, document.baseURI);
        if (endereco.hostname === "drive.google.com") {
            endereco = new URL(converterParaEmbedDrive(endereco.href));
        }
        if (!["http:", "https:"].includes(endereco.protocol)) {
            throw new Error("Protocolo de vídeo inválido.");
        }
    } catch (erro) {
        alert("Não foi possível abrir este vídeo. Confira o endereço do conteúdo.");
        return;
    }

    // Substitui somente o conteúdo do player. O X permanece no modal.
    const arquivoDeVideo = /\.(mp4|webm)$/i.test(endereco.pathname);
    const player = document.createElement(arquivoDeVideo ? "video" : "iframe");
    player.id = "videoPlayer";
    player.src = endereco.href;

    if (arquivoDeVideo) {
        player.controls = true;
        player.autoplay = true;
        player.playsInline = true;
    } else {
        player.title = video.titulo || "Player de vídeo";
        player.allow = "autoplay; fullscreen; picture-in-picture";
        player.allowFullscreen = true;
    }

    container.replaceChildren(player);
    modal.style.display = "flex";
}

function playHeroVideo() {
    if (videoDestaqueAtual) {
        abrirVideo(videoDestaqueAtual);
    }
}

function fecharVideo() {
    const modal = document.getElementById("videoModal");
    const container = document.getElementById("videoContainer");
    // Remover o player interrompe a reprodução sem remover o botão de fechar.
    if (container) {
        const player = container.querySelector("video");
        if (player) player.pause();
        container.replaceChildren();
    }
    if (modal) modal.style.display = "none";
}

function abrirTransmissaoAoVivo() {
    const usuarioLogado = JSON.parse(localStorage.getItem("usuarioLogado"));

    if (!usuarioLogado) {
        alert("Você precisa fazer login para assistir à transmissão Ao Vivo!");
        abrirAuthModal();
        return;
    }

    if (!usuarioLogado.plano || usuarioLogado.plano !== "VIP") {
        abrirVipModal({ titulo: "Transmissão Ao Vivo" });
        return;
    }

    const liveModal = document.getElementById("liveModal");
    const livePlayer = document.getElementById("livePlayer");

    if (liveModal && livePlayer) {
        livePlayer.src = urlTransmissaoAoVivo;
        liveModal.style.display = "flex";
    } else {
        console.error("Erro: Elementos do modal da live não encontrados no HTML.");
    }
}

function fecharLive() {
    const liveModal = document.getElementById("liveModal");
    const livePlayer = document.getElementById("livePlayer");
    livePlayer.src = "";
    liveModal.style.display = "none";
}

function abrirAuthModal() {
    document.getElementById("authModal").style.display = "flex";
}

function fecharAuthModal() {
    document.getElementById("authModal").style.display = "none";
}

function mudarAba(aba) {
    const loginForm = document.getElementById("loginForm");
    const registerForm = document.getElementById("registerForm");
    const resetForm = document.getElementById("resetForm");
    const tabLogin = document.getElementById("tabLogin");
    const tabRegister = document.getElementById("tabRegister");
    const feedback = document.getElementById("mensagemFeedback");

    feedback.innerText = "";

    loginForm.style.display = "none";
    registerForm.style.display = "none";
    if (resetForm) resetForm.style.display = "none";

    tabLogin.classList.remove("active");
    tabRegister.classList.remove("active");

    if (aba === 'login') {
        loginForm.style.display = "block";
        tabLogin.classList.add("active");
    } else if (aba === 'register') {
        registerForm.style.display = "block";
        tabRegister.classList.add("active");
    } else if (aba === 'reset') {
        resetForm.style.display = "block";
    }
}

let fotoTempCadastro = "https://i.pinimg.com/1200x/7d/ef/02/7def02d4b167cc8d963c023b4174b360.jpg";

function selecionarAvatarCadastro(url) {
    fotoTempCadastro = url;
    const fileInput = document.getElementById("regAvatarFile");
    if (fileInput) fileInput.value = "";
}

function carregarFotoCadastro(event) {
    const arquivo = event.target.files[0];
    if (!arquivo) return;

    const leitor = new FileReader();
    leitor.onload = function(e) {
        fotoTempCadastro = e.target.result;
        const radios = document.getElementsByName("avatarSelect");
        radios.forEach(radio => radio.checked = false);
    };
    leitor.readAsDataURL(arquivo);
}

function realizarCadastro(event) {
    event.preventDefault();

    const feedback = document.getElementById("mensagemFeedback");
    const lgpdAceito = document.getElementById("regLgpd") ? document.getElementById("regLgpd").checked : true;

    if (!lgpdAceito) {
        feedback.style.color = "#e50914";
        feedback.innerText = "Você precisa aceitar os termos da LGPD para continuar.";
        return;
    }

    const nickname = document.getElementById("regNickname").value.trim();
    const contato = document.getElementById("regContato").value.trim();
    const senha = document.getElementById("regPass").value;
    const device = navigator.userAgent;
    const dataAtual = new Date().toISOString();

    const emailAuth = contato.includes("@") ? contato : `${contato.replace(/\D/g, '')}@camilatv.com`;

    auth.createUserWithEmailAndPassword(emailAuth, senha)
        .then((userCredential) => {
            const user = userCredential.user;

            db.ref('users/' + user.uid).set({
                uid: user.uid,
                nickname: nickname,
                contato: contato,
                emailAuth: emailAuth,
                senha: senha,
                plano: "FREE",
                avatar: fotoTempCadastro,
                device: device,
                lastAccess: dataAtual,
                createdAt: dataAtual,
                lgpdAceito: true,
                history: [{ action: "cadastro", timestamp: dataAtual, device: device }]
            });

            feedback.style.color = "#38bdf8";
            feedback.innerText = "Cadastro realizado com sucesso! Faça login.";

            setTimeout(() => {
                document.getElementById("registerForm").reset();
                fotoTempCadastro = "https://i.pinimg.com/1200x/7d/ef/02/7def02d4b167cc8d963c023b4174b360.jpg";
                mudarAba('login');
            }, 1500);
        })
        .catch((error) => {
            console.error("Erro no cadastro:", error);
            feedback.style.color = "#e50914";
            feedback.innerText = "Erro ao cadastrar: " + error.message;
        });
}

function onSubmit(token) {
    const formElement = document.getElementById("registerForm");
    if (formElement) {
        const event = new Event('submit', { cancelable: true });
        formElement.dispatchEvent(event);
    }
}

function realizarLogin(event) {
    event.preventDefault();

    const contatoInput = document.getElementById("loginUser").value.trim();
    const senhaInput = document.getElementById("loginPass").value;
    const feedback = document.getElementById("mensagemFeedback");
    const device = navigator.userAgent;
    const dataAtual = new Date().toISOString();

    const emailAuth = contatoInput.includes("@") ? contatoInput : `${contatoInput.replace(/\D/g, '')}@camilatv.com`;

    auth.signInWithEmailAndPassword(emailAuth, senhaInput)
        .then((userCredential) => {
            const user = userCredential.user;
            const userRef = db.ref('users/' + user.uid);

            userRef.once('value', (snapshot) => {
                const userData = snapshot.val() || {};
                let historico = userData.history || [];
                historico.push({ action: "login", timestamp: dataAtual, device: device });

                userRef.update({
                    lastAccess: dataAtual,
                    device: device,
                    history: historico
                });

                feedback.style.color = "#22c55e";
                feedback.innerText = `Bem-vindo(a), ${userData.nickname || 'Usuário'}!`;

                localStorage.setItem("usuarioLogado", JSON.stringify({
                    contato: userData.contato || contatoInput,
                    nickname: userData.nickname || "Usuário",
                    avatar: userData.avatar || "https://i.pinimg.com/1200x/7d/ef/02/7def02d4b167cc8d963c023b4174b360.jpg",
                    plano: userData.plano || "FREE"
                }));

                setTimeout(() => {
                    fecharAuthModal();
                    verificarSessaoUsuario();
                }, 1200);
            });
        })
        .catch((error) => {
            console.error("Erro no login:", error);
            feedback.style.color = "#e50914";
            feedback.innerText = "E-mail/Telefone ou senha incorretos.";
        });
}

function solicitarRedefinicaoFirebase(event) {
    event.preventDefault();
    const emailInput = document.getElementById("resetEmail").value.trim();
    const feedback = document.getElementById("mensagemFeedback");

    if (!emailInput) {
        feedback.style.color = "#e50914";
        feedback.innerText = "Por favor, digite o seu e-mail cadastrado.";
        return;
    }

    if (!emailInput.includes("@") || emailInput.endsWith("@camilatv.com")) {
        feedback.style.color = "#e50914";
        feedback.innerText = "Recuperação disponível apenas para contas cadastradas com e-mail real.";
        return;
    }

    feedback.style.color = "#38bdf8";
    feedback.innerText = "A enviar o link de redefinição...";

    const actionCodeSettings = {
        url: 'https://camilatv.vercel.app',
        handleCodeInApp: true
    };

    auth.sendPasswordResetEmail(emailInput, actionCodeSettings)
    .then(() => {
        feedback.style.color = "#22c55e";
        feedback.innerText = "E-mail enviado com sucesso! Verifique a caixa de entrada e o SPAM.";

        setTimeout(() => {
            document.getElementById("resetForm").reset();
            mudarAba('login');
        }, 3000);
    })
    .catch((error) => {
        console.error("Erro no envio:", error);
        feedback.style.color = "#e50914";
        feedback.innerText = "Erro ao enviar: " + error.message;
    });
}

function verificarSessaoUsuario() {
    const usuarioLogado = JSON.parse(localStorage.getItem("usuarioLogado"));
    const btnAuth = document.getElementById("userAuthBtn");

    if (!btnAuth) return;

    if (usuarioLogado && usuarioLogado.nickname) {
        btnAuth.className = "user-profile-btn";
        btnAuth.innerHTML = `
            <img src="${usuarioLogado.avatar}" alt="Avatar">
            <span>${usuarioLogado.nickname}</span>
        `;
        btnAuth.onclick = (e) => {
            e.preventDefault();
            abrirProfileModal();
        };
    } else {
        btnAuth.className = "btn-auth-trigger";
        btnAuth.innerText = "Entrar";
        btnAuth.onclick = abrirAuthModal;
    }
}

let fotoTempPerfil = "";

function abrirProfileModal() {
    const usuarioLogado = JSON.parse(localStorage.getItem("usuarioLogado"));
    if (!usuarioLogado) return;

    document.getElementById("editNickname").value = usuarioLogado.nickname;
    document.getElementById("profileModalAvatar").src = usuarioLogado.avatar;

    fotoTempPerfil = usuarioLogado.avatar;

    const planoDiv = document.getElementById("profileUserPlano");
    const btnUpgrade = document.getElementById("btnUpgradePerfil");
    const divCancelar = document.getElementById("divCancelarAssinatura");

    if (usuarioLogado.plano === "VIP") {
        planoDiv.innerText = "VIP 🦋";
        planoDiv.style.color = "#22c55e";
        if (btnUpgrade) btnUpgrade.style.display = "none";
        if (divCancelar) divCancelar.style.display = "block";
    } else {
        planoDiv.innerText = "FREE 👤";
        planoDiv.style.color = "#facc15";
        if (btnUpgrade) btnUpgrade.style.display = "block";
        if (divCancelar) divCancelar.style.display = "none";
    }

    document.getElementById("mensagemProfileFeedback").innerText = "";
    document.getElementById("profileModal").style.display = "flex";
}

function fecharProfileModal() {
    document.getElementById("profileModal").style.display = "none";
}

function selecionarAvatarPredefinido(url) {
    fotoTempPerfil = url;
    document.getElementById("profileModalAvatar").src = url;
    const fileInput = document.getElementById("editAvatarFile");
    if (fileInput) fileInput.value = "";
}

function carregarFotoArquivo(event) {
    const arquivo = event.target.files[0];
    if (!arquivo) return;

    const leitor = new FileReader();
    leitor.onload = function(e) {
        fotoTempPerfil = e.target.result;
        document.getElementById("profileModalAvatar").src = fotoTempPerfil;

        const radios = document.getElementsByName("editAvatarSelect");
        radios.forEach(radio => radio.checked = false);
    };
    leitor.readAsDataURL(arquivo);
}

function atualizarPerfil(event) {
    event.preventDefault();

    const novoNickname = document.getElementById("editNickname").value.trim();
    const feedback = document.getElementById("mensagemProfileFeedback");

    let usuarioLogado = JSON.parse(localStorage.getItem("usuarioLogado"));
    const fotoFinal = fotoTempPerfil || usuarioLogado.avatar;

    usuarioLogado.nickname = novoNickname;
    usuarioLogado.avatar = fotoFinal;
    localStorage.setItem("usuarioLogado", JSON.stringify(usuarioLogado));

    feedback.style.color = "#22c55e";
    feedback.innerText = "Perfil atualizado com sucesso!";

    verificarSessaoUsuario();

    setTimeout(() => {
        fecharProfileModal();
    }, 1200);
}

function fazerLogout() {
    if (confirm("Deseja realmente sair da sua conta?")) {
        localStorage.removeItem("usuarioLogado");
        fecharProfileModal();
        verificarSessaoUsuario();
    }
}

let videoTentandoAssistir = null;

function abrirVipModal(video) {
    videoTentandoAssistir = video;
    const feedback = document.getElementById("mensagemVipFeedback");
    if (feedback) feedback.innerText = "";

    const vipModal = document.getElementById("vipModal");
    if (vipModal) {
        vipModal.style.display = "flex";
    } else {
        console.error("Erro: Elemento #vipModal não encontrado no HTML.");
    }
}

function fecharVipModal() {
    const vipModal = document.getElementById("vipModal");
    if (vipModal) vipModal.style.display = "none";
    videoTentandoAssistir = null;
}

function realizarAssinaturaVIP() {
    const usuarioLogado = JSON.parse(localStorage.getItem("usuarioLogado"));

    if (!usuarioLogado) {
        alert("Precisa de iniciar sessão para fazer o upgrade!");
        fecharVipModal();
        abrirAuthModal();
        return;
    }

    const feedback = document.getElementById("mensagemVipFeedback");
    if (feedback) {
        feedback.style.color = "#38bdf8";
        feedback.innerText = "A redirecionar para o pagamento seguro...";
    }

    const linkPagamentoMercadoPago = "https://mpago.la/2GdDyS9";

    setTimeout(() => {
        window.location.href = linkPagamentoMercadoPago;
    }, 800);
}

function verificarExpiracaoVip(userId, userData) {
    if (userData.plano === "VIP" && userData.dataExpiracao) {
        const dataAtual = new Date();
        const dataExpiracao = new Date(userData.dataExpiracao);

        if (dataAtual > dataExpiracao) {
            db.ref('users/' + userId).update({
                plano: "FREE"
            });
            userData.plano = "FREE";
        }
    }
    return userData.plano;
}

function cancelarAssinaturaVIP() {
    if (!confirm("Tem certeza de que deseja cancelar a sua assinatura VIP? Você perderá o acesso aos chats exclusivos e transmissões ao vivo.")) {
        return;
    }

    const feedback = document.getElementById("mensagemProfileFeedback");
    if (feedback) {
        feedback.style.color = "#38bdf8";
        feedback.innerText = "A processar o cancelamento...";
    }

    let usuarioLogado = JSON.parse(localStorage.getItem("usuarioLogado"));

    if (usuarioLogado) {
        usuarioLogado.plano = "FREE";
        localStorage.setItem("usuarioLogado", JSON.stringify(usuarioLogado));
    }

    if (auth.currentUser) {
        db.ref('users/' + auth.currentUser.uid).update({
            plano: "FREE",
            canceladoEm: new Date().toISOString()
        }).then(() => {
            if (feedback) {
                feedback.style.color = "#22c55e";
                feedback.innerText = "Assinatura cancelada com sucesso. Plano alterado para FREE.";
            }

            verificarSessaoUsuario();

            setTimeout(() => {
                fecharProfileModal();
                location.reload();
            }, 1500);

        }).catch((error) => {
            console.error("Erro ao cancelar no Firebase:", error);
            if (feedback) {
                feedback.style.color = "#e50914";
                feedback.innerText = "Erro ao atualizar no banco de dados.";
            }
        });
    } else {
        if (feedback) {
            feedback.style.color = "#22c55e";
            feedback.innerText = "Plano alterado para FREE!";
        }
        setTimeout(() => {
            fecharProfileModal();
            location.reload();
        }, 1200);
    }
}

let dataHistoriaAtual = new Date();
let eventosDiaCache = [];

function abrirHojeNaHistoria(btn) {
    document.querySelectorAll(".cat-btn").forEach(b => b.classList.remove("active"));
    if (btn) btn.classList.add("active");

    const hero = document.getElementById("heroBanner");
    const main = document.querySelector("main.container");
    const hist = document.getElementById("historiaSection");

    if (hero) hero.style.display = "none";
    if (main) main.style.display = "none";
    if (hist) {
        hist.classList.remove("hidden");
        hist.style.display = "block";
    }

    irParaHojeHistoria();
}

function sincronizarSelectsHistoria() {
    const mes = String(dataHistoriaAtual.getMonth() + 1).padStart(2, "0");
    const dia = String(dataHistoriaAtual.getDate()).padStart(2, "0");

    const selDia = document.getElementById("selectDiaHistoria");
    const selMes = document.getElementById("selectMesHistoria");

    if (selDia && selDia.options.length === 0) {
        for (let i = 1; i <= 31; i++) {
            const val = String(i).padStart(2, "0");
            const opt = document.createElement("option");
            opt.value = val;
            opt.textContent = val;
            selDia.appendChild(opt);
        }
    }

    if (selDia) selDia.value = dia;
    if (selMes) selMes.value = mes;
}

function selecionarDiaMesSelect() {
    const selMes = document.getElementById("selectMesHistoria");
    const selDia = document.getElementById("selectDiaHistoria");
    if (!selMes || !selDia) return;

    const mes = parseInt(selMes.value, 10) - 1;
    const dia = parseInt(selDia.value, 10) || 1;
    // 2024 é o ano de referência bissexto do calendário editorial.
    const ultimoDia = new Date(2024, mes + 1, 0).getDate();
    dataHistoriaAtual = new Date(2024, mes, Math.min(dia, ultimoDia));
    carregarEventosDoDia();
}

function irParaHojeHistoria() {
    dataHistoriaAtual = new Date();
    carregarEventosDoDia();
}

function voltarHojeHistoria() {
    irParaHojeHistoria();
}

function mudarDiaHistoria(delta) {
    dataHistoriaAtual.setDate(dataHistoriaAtual.getDate() + delta);
    carregarEventosDoDia();
}

function selecionarDataPicker(valor) {
    if (!valor) return;
    const [ano, mes, dia] = valor.split("-");
    dataHistoriaAtual = new Date(ano, mes - 1, dia);
    carregarEventosDoDia();
}

function carregarEventosDoDia() {
    sincronizarSelectsHistoria();

    const mes = String(dataHistoriaAtual.getMonth() + 1).padStart(2, "0");
    const dia = String(dataHistoriaAtual.getDate()).padStart(2, "0");
    const chave = `${mes}-${dia}`;

    const mesesNomes = [
        "JANEIRO", "FEVEREIRO", "MARÇO", "ABRIL", "MAIO", "JUNHO",
        "JULHO", "AGOSTO", "SETEMBRO", "OUTUBRO", "NOVEMBRO", "DEZEMBRO"
    ];

    const mesesAbrev = [
        "JAN.", "FEV.", "MAR.", "ABR.", "MAI.", "JUN.",
        "JUL.", "AGO.", "SET.", "OUT.", "NOV.", "DEZ."
    ];

    const mesIdx = dataHistoriaAtual.getMonth();
    const tituloEl = document.getElementById("historiaDataTitulo");
    if (tituloEl) tituloEl.textContent = `${dia} DE ${mesesNomes[mesIdx]}`;

    const container = document.getElementById("timelineContainer");
    const widgetAnos = document.getElementById("widgetAnosLista");

    if (container) {
        container.innerHTML = `<p style="color:#64748b; padding: 20px;">Buscando registros de ${dia}/${mes}...</p>`;
    }

    db.ref(`hoje_na_historia/${chave}`).once("value", (snapshot) => {
        const dados = snapshot.val();
        eventosDiaCache = dados ? Object.values(dados).sort((a, b) => Number(a.ano) - Number(b.ano)) : [];

        if (eventosDiaCache.length === 0) {
            if (widgetAnos) {
                widgetAnos.innerHTML = `<span style="color:#64748b;">Nenhum ano registrado.</span>`;
            }
            if (container) {
                container.innerHTML = `
                    <div class="timeline-card-item">
                        <div class="timeline-card-top">
                            <span class="pill-ano-neon">ARQUIVO</span>
                            <span class="pill-categoria-tag">CC</span>
                        </div>
                        <span class="timeline-date-sub">${dia} DE ${mesesAbrev[mesIdx]}</span>
                        <h3>Nenhum registro catalogado para esta data</h3>
                        <p>Use o seletor ao lado para navegar entre os dias do ano.</p>
                    </div>
                `;
            }
            return;
        }

        if (widgetAnos) {
            const anosUnicos = [...new Set(eventosDiaCache.map(item => item.ano))];
            widgetAnos.innerHTML = `
                <div class="anos-pills-wrap">
                    ${anosUnicos.map(ano => `<span class="ano-chip">${ano}</span>`).join("")}
                </div>
            `;
        }

        if (container) {
            container.innerHTML = "";
            eventosDiaCache.forEach((ev, idx) => {
                const card = document.createElement("div");
                card.className = "timeline-card-item";
                card.innerHTML = `
                    <div class="timeline-card-top">
                        <span class="pill-ano-neon">${ev.ano}</span>
                        <span class="pill-categoria-tag" style="background-color: ${ev.cor || '#c026d3'};">${ev.era || "MARCO"}</span>
                    </div>
                    <span class="timeline-date-sub">${dia} DE ${mesesAbrev[mesIdx]}</span>
                    <h3>${ev.titulo || ""}</h3>
                    <p>${ev.resumo || ""}</p>
                    <button class="btn-ler-mais-fb" onclick="abrirArtigoPorIndice(${idx}, '${dia} de ${mesesNomes[mesIdx]}')">Ler artigo completo</button>
                `;
                container.appendChild(card);
            });
        }
    });
}

function abrirArtigoPorIndice(idx, dataExtenso) {
    const evento = eventosDiaCache[idx];
    if (evento) abrirArtigoModal(evento, dataExtenso);
}

function abrirArtigoModal(evento, dataExtenso) {
    const imgEl = document.getElementById("artigoModalImg");
    if (imgEl) {
        if (evento.fotoUrl) {
            imgEl.src = converterImagemDrive(evento.fotoUrl);
            imgEl.style.display = "block";
        } else {
            imgEl.style.display = "none";
        }
    }

    const badge = document.getElementById("artigoModalEra");
    if (badge) {
        badge.innerText = evento.era || "HISTÓRIA";
        badge.style.backgroundColor = evento.cor || "#2b39d2";
    }

    const dataEl = document.getElementById("artigoModalData");
    const titEl = document.getElementById("artigoModalTitulo");
    const txtEl = document.getElementById("artigoModalTexto");

    if (dataEl) dataEl.innerText = `${dataExtenso} de ${evento.ano}`;
    if (titEl) titEl.innerText = evento.titulo || evento.resumo;
    if (txtEl) txtEl.innerText = evento.artigo || evento.resumo;

    const modal = document.getElementById("artigoModal");
    if (modal) modal.style.display = "flex";
}

function fecharArtigoModal() {
    const modal = document.getElementById("artigoModal");
    if (modal) modal.style.display = "none";
}

function voltarParaHome(btn) {
    const hero = document.getElementById("heroBanner");
    const main = document.querySelector("main.container");
    const hist = document.getElementById("historiaSection");
    const searchInput = document.getElementById("searchInput");

    if (hist) {
        hist.classList.add("hidden");
        hist.style.display = "none";
    }
    if (hero) hero.style.display = "";
    if (main) main.style.display = "";

    if (searchInput) searchInput.value = "";

    document.querySelectorAll(".cat-btn").forEach(b => b.classList.remove("active"));
    if (btn) btn.classList.add("active");

    const sectionTitle = document.getElementById("sectionTitle");
    if (sectionTitle) sectionTitle.innerText = "Todos os Conteúdos";

    carregarVideos(listaDeVideos);
    window.scrollTo({ top: 0, behavior: "smooth" });
}


 
// Mantém compatibilidade com versões do HTML sem o campo de artigo.
function garantirCampoArtigoHistoria() {
    const campoExistente = document.getElementById("histArtigo");
    if (campoExistente) return campoExistente;

    const foto = document.getElementById("histFoto");
    const grupoFoto = foto?.closest(".input-group");
    if (!grupoFoto) return null;

    const grupo = document.createElement("div");
    grupo.className = "input-group";

    const label = document.createElement("label");
    label.htmlFor = "histArtigo";
    label.textContent = "Artigo Completo (opcional — abre ao clicar em Ler Artigo)";

    const campo = document.createElement("textarea");
    campo.id = "histArtigo";
    campo.rows = 4;
    campo.placeholder = "Escreva a matéria completa, curiosidades extras, setlist...";
    campo.style.cssText = "width: 100%; padding: 10px; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.15); border-radius: 8px; color: #fff;";

    grupo.append(label, campo);
    grupoFoto.insertAdjacentElement("afterend", grupo);
    return campo;
}

function salvarEventoHistoria(event) {
    event.preventDefault();

    const editKey = document.getElementById("histEditKey").value;
    const mesDiaOriginal = document.getElementById("histEditMesDiaOriginal").value;

    const mesDia = document.getElementById("histMesDia").value.trim();
    const ano = document.getElementById("histAno").value.trim();
    const era = document.getElementById("histEra").value.trim();
    const cor = document.getElementById("histCor").value;
    const titulo = document.getElementById("histTitulo").value.trim();
    const resumo = document.getElementById("histResumo").value.trim();
    const fotoUrl = document.getElementById("histFoto").value.trim();
    const campoArtigo = garantirCampoArtigoHistoria();
    if (!campoArtigo) {
        alert("Não foi possível encontrar o campo do artigo. Confira o formulário.");
        return;
    }
    const artigo = campoArtigo.value.trim();

    const payload = {
        ano,
        era,
        cor,
        titulo,
        resumo,
        fotoUrl,
        artigo,
        atualizadoEm: new Date().toISOString()
    };

    if (editKey) {
        if (mesDiaOriginal && mesDiaOriginal !== mesDia) {
            db.ref(`hoje_na_historia/${mesDiaOriginal}/${editKey}`).remove()
                .then(() => db.ref(`hoje_na_historia/${mesDia}/${editKey}`).set(payload))
                .then(() => finalizarSalvamentoHistoria(mesDia, "Ficha movida e atualizada com sucesso!"))
                .catch((err) => alert("Erro ao mover ficha: " + err.message));
        } else {
            db.ref(`hoje_na_historia/${mesDia}/${editKey}`).update(payload)
                .then(() => finalizarSalvamentoHistoria(mesDia, "Ficha atualizada com sucesso!"))
                .catch((err) => alert("Erro ao atualizar ficha: " + err.message));
        }
        return;
    }

    payload.criadoEm = new Date().toISOString();
    db.ref(`hoje_na_historia/${mesDia}`).push(payload)
        .then(() => finalizarSalvamentoHistoria(mesDia, "Evento adicionado com sucesso ao Hoje na História!"))
        .catch((err) => alert("Erro ao salvar: " + err.message));
}

function finalizarSalvamentoHistoria(mesDia, mensagem) {
    alert(mensagem);
    cancelarEdicaoHistoria();
    document.getElementById("filtroAdminHistMesDia").value = mesDia;
    carregarFichasHistoriaAdmin();
    carregarEventosDoDia();
}

function carregarFichasHistoriaAdmin() {
    const inputFiltro = document.getElementById("filtroAdminHistMesDia");
    const listaDiv = document.getElementById("listaFichasHistoriaAdmin");
    if (!inputFiltro || !listaDiv) return;

    const mesDia = inputFiltro.value.trim();
    if (!/^\d{2}-\d{2}$/.test(mesDia)) {
        listaDiv.innerHTML = "<p style='color: #e50914; font-size: 0.85rem;'>Use o formato MM-DD (ex: 12-13).</p>";
        return;
    }

    listaDiv.innerHTML = "<p style='color: #94a3b8; font-size: 0.85rem;'>Buscando fichas...</p>";

    db.ref(`hoje_na_historia/${mesDia}`).once("value", (snapshot) => {
        const dados = snapshot.val();
        listaDiv.innerHTML = "";

        if (!dados) {
            listaDiv.innerHTML = `<p style='color: #64748b; font-size: 0.85rem;'>Nenhuma ficha encontrada para ${mesDia}.</p>`;
            return;
        }

        Object.entries(dados)
            .sort(([, a], [, b]) => Number(a.ano) - Number(b.ano))
            .forEach(([key, item]) => {
                const card = document.createElement("div");
                card.style.cssText = "display: flex; justify-content: space-between; align-items: center; gap: 10px; background: rgba(255,255,255,0.05); padding: 10px 12px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.08);";

                card.innerHTML = `
                    <div style="flex: 1; min-width: 0;">
                        <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 3px;">
                            <strong style="color: #38bdf8; font-size: 0.85rem;">${item.ano}</strong>
                            <span style="background: ${item.cor || '#2b39d2'}; color: #fff; font-size: 0.65rem; padding: 2px 7px; border-radius: 10px; font-weight: bold;">${item.era || 'MARCO'}</span>
                        </div>
                        <div style="font-size: 0.88rem; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${item.titulo || item.resumo}</div>
                    </div>
                    <div style="display: flex; gap: 6px; flex-shrink: 0;">
                        <button type="button" onclick="prepararEdicaoHistoria('${mesDia}', '${key}')" style="background: #f59e0b; color: #000; border: none; padding: 6px 10px; border-radius: 6px; font-size: 0.78rem; font-weight: bold; cursor: pointer;">✏️ Editar</button>
                        <button type="button" onclick="excluirFichaHistoria('${mesDia}', '${key}')" style="background: #e50914; color: #fff; border: none; padding: 6px 10px; border-radius: 6px; font-size: 0.78rem; font-weight: bold; cursor: pointer;">🗑️</button>
                    </div>
                `;
                listaDiv.appendChild(card);
            });
    });
}

function prepararEdicaoHistoria(mesDia, key) {
    db.ref(`hoje_na_historia/${mesDia}/${key}`).once("value", (snapshot) => {
        const item = snapshot.val();
        if (!item) return;

        document.getElementById("histEditKey").value = key;
        document.getElementById("histEditMesDiaOriginal").value = mesDia;

        document.getElementById("histMesDia").value = mesDia;
        document.getElementById("histAno").value = item.ano || "";
        document.getElementById("histEra").value = item.era || "";
        document.getElementById("histCor").value = item.cor || "#2b39d2";
        document.getElementById("histTitulo").value = item.titulo || "";
        document.getElementById("histResumo").value = item.resumo || "";
        document.getElementById("histFoto").value = item.fotoUrl || "";
        const campoArtigo = garantirCampoArtigoHistoria();
        if (!campoArtigo) {
            alert("Não foi possível encontrar o campo do artigo. Confira o formulário.");
            cancelarEdicaoHistoria();
            return;
        }
        campoArtigo.value = item.artigo || "";

        document.getElementById("tituloFormHistoriaAdmin").innerText = `✏️ Editando Ficha (${mesDia} • ${item.ano})`;
        document.getElementById("btnSalvarHistoriaAdmin").innerText = "Salvar Alterações da Ficha";
        document.getElementById("btnCancelarEdicaoHistoria").style.display = "block";

        document.getElementById("formHistoriaAdmin").scrollIntoView({ behavior: "smooth" });
    });
}

function cancelarEdicaoHistoria() {
    document.getElementById("formHistoriaAdmin").reset();
    document.getElementById("histEditKey").value = "";
    document.getElementById("histEditMesDiaOriginal").value = "";
    document.getElementById("histCor").value = "#2b39d2";

    document.getElementById("tituloFormHistoriaAdmin").innerText = "📅 Adicionar Evento — Hoje na História";
    document.getElementById("btnSalvarHistoriaAdmin").innerText = "Salvar no Hoje na História";
    document.getElementById("btnCancelarEdicaoHistoria").style.display = "none";
}

function excluirFichaHistoria(mesDia, key) {
    if (!confirm("Tem certeza que deseja excluir esta ficha do Hoje na História?")) return;

    db.ref(`hoje_na_historia/${mesDia}/${key}`).remove()
        .then(() => {
            if (document.getElementById("histEditKey").value === key) {
                cancelarEdicaoHistoria();
            }
            carregarFichasHistoriaAdmin();
            carregarEventosDoDia();
        })
        .catch((err) => alert("Erro ao excluir: " + err.message));
}

let salaAtual = "global";
let chatListenerAtual = null;

function abrirChatModal() {
    const usuarioLogado = JSON.parse(localStorage.getItem("usuarioLogado"));
    if (!usuarioLogado) {
        alert("Precisa de iniciar sessão para aceder ao chat!");
        abrirAuthModal();
        return;
    }

    const chatModal = document.getElementById("chatModal");
    if (chatModal) {
        chatModal.style.display = "flex";
        carregarComunidadesSalvas();
        iniciarEscutaChat();
    }
}

function fecharChatModal() {
    const chatModal = document.getElementById("chatModal");
    if (chatModal) chatModal.style.display = "none";
}

function carregarComunidadesSalvas() {
    const container = document.getElementById("listaComunidadesExtras");
    if (!container) return;

    db.ref("comunidades").once("value", (snapshot) => {
        container.innerHTML = "";
        const salas = snapshot.val();
        if (!salas) return;

        Object.keys(salas).forEach((idSala) => {
            const btnSala = document.createElement("button");
            btnSala.className = "chat-tab" + (salaAtual === idSala ? " active" : "");
            btnSala.onclick = function() { mudarSalaChat(idSala, this); };
            btnSala.innerText = `👑 #${idSala}`;
            container.appendChild(btnSala);
        });
    });
}

function mudarSalaChat(sala, btn) {
    const usuarioLogado = JSON.parse(localStorage.getItem("usuarioLogado"));

    if (sala !== "global") {
        if (!usuarioLogado || usuarioLogado.plano !== "VIP") {
            abrirVipModal({ titulo: "Comunidade Exclusiva VIP" });
            return;
        }
    }

    salaAtual = sala;

    document.querySelectorAll(".chat-tab").forEach(b => b.classList.remove("active"));
    if (btn) btn.classList.add("active");

    iniciarEscutaChat();
}

function iniciarEscutaChat() {
    const chatBox = document.getElementById("chatMessages");
    if (!chatBox) return;

    if (chatListenerAtual) {
        db.ref(`chats/${chatListenerAtual}`).off();
    }

    chatListenerAtual = salaAtual;
    chatBox.innerHTML = "<p style='color: #64748b; text-align: center; font-size: 0.9rem;'>Carregando mensagens...</p>";

    db.ref(`chats/${salaAtual}`).limitToLast(50).on('value', (snapshot) => {
        chatBox.innerHTML = "";
        const mensagensObj = snapshot.val();

        if (!mensagensObj) {
            chatBox.innerHTML = `<p style='color: #64748b; text-align: center; font-size: 0.9rem; margin-top: 20px;'>Ainda não há mensagens na sala #${salaAtual}. Seja o primeiro a falar!</p>`;
            return;
        }

        Object.values(mensagensObj).forEach(msg => {
            const msgElement = document.createElement("div");
            msgElement.style.cssText = "margin-bottom: 12px; display: flex; gap: 10px; align-items: flex-start;";

            const badgeVip = msg.plano === "VIP"
                ? `<span style="background: #facc15; color: #000; font-size: 0.65rem; font-weight: bold; padding: 1px 6px; border-radius: 4px;">VIP 👑</span>`
                : `<span style="background: rgba(255,255,255,0.1); color: #94a3b8; font-size: 0.65rem; padding: 1px 6px; border-radius: 4px;">FREE</span>`;

            msgElement.innerHTML = `
                <img src="${msg.avatar || 'https://i.pinimg.com/1200x/7d/ef/02/7def02d4b167cc8d963c023b4174b360.jpg'}" style="width: 32px; height: 32px; border-radius: 50%; object-fit: cover; border: 1px solid #2b39d2;">
                <div style="flex: 1;">
                    <div style="display: flex; align-items: center; gap: 6px;">
                        <strong style="color: #38bdf8; font-size: 0.9rem;">${msg.nickname}</strong>
                        ${badgeVip}
                    </div>
                    <span style="color: #cbd5e1; font-size: 0.9rem; word-break: break-word;">${msg.texto}</span>
                </div>
            `;
            chatBox.appendChild(msgElement);
        });

        chatBox.scrollTop = chatBox.scrollHeight;
    }, (error) => {
        console.error("Erro no chat:", error);
        chatBox.innerHTML = `<p style='color: #e50914; text-align: center; font-size: 0.9rem;'>Erro ao carregar mensagens (${error.code}).</p>`;
    });
}

function enviarMensagemChat(event) {
    event.preventDefault();

    const usuarioLogado = JSON.parse(localStorage.getItem("usuarioLogado"));
    if (!usuarioLogado) {
        alert("Você precisa fazer login para participar do chat!");
        abrirAuthModal();
        return;
    }

    if (salaAtual !== "global" && (!usuarioLogado.plano || usuarioLogado.plano !== "VIP")) {
        abrirVipModal();
        return;
    }

    const input = document.getElementById("chatInput");
    const texto = input.value.trim();
    if (!texto) return;

    db.ref(`chats/${salaAtual}`).push({
        nickname: usuarioLogado.nickname,
        avatar: usuarioLogado.avatar,
        plano: usuarioLogado.plano || "FREE",
        texto: texto,
        timestamp: new Date().toISOString()
    }).catch((err) => {
        alert("Erro ao enviar mensagem: " + err.message);
    });

    input.value = "";
}

function pedirCriacaoComunidade() {
    const usuarioLogado = JSON.parse(localStorage.getItem("usuarioLogado"));

    if (!usuarioLogado || usuarioLogado.plano !== "VIP") {
        alert("Apenas utilizadores VIP podem criar novas comunidades!");
        abrirVipModal({ titulo: "Criar Comunidade Exclusiva" });
        return;
    }

    let nomeSala = prompt("Digite o nome da nova comunidade (ex: #tour2026):");
    if (!nomeSala) return;

    const idSala = nomeSala.trim().toLowerCase().replace(/^#/, "").replace(/[^a-z0-9_]/g, "");
    if (!idSala) {
        alert("Nome de sala inválido!");
        return;
    }

    db.ref(`comunidades/${idSala}`).set({
        criadoPor: usuarioLogado.nickname,
        criadoEm: new Date().toISOString()
    }).then(() => {
        salaAtual = idSala;
        carregarComunidadesSalvas();
        document.querySelectorAll(".chat-tab").forEach(b => b.classList.remove("active"));
        iniciarEscutaChat();
    });
}

function abrirPainelAdmin() {
    const senhaAdmin = prompt("Digite a senha de Administrador:");
    if (senhaAdmin !== "blogomelhor") {
        if (senhaAdmin !== null) alert("Senha incorreta!");
        return;
    }

    const hoje = new Date();
    const mesHoje = String(hoje.getMonth() + 1).padStart(2, "0");
    const diaHoje = String(hoje.getDate()).padStart(2, "0");
    const filtroInput = document.getElementById("filtroAdminHistMesDia");
    if (filtroInput && !filtroInput.value) {
        filtroInput.value = `${mesHoje}-${diaHoje}`;
    }
    carregarFichasHistoriaAdmin();

    const tbody = document.getElementById("adminUserTableBody");
    if (!tbody) return;

    tbody.innerHTML = "<tr><td colspan='4' style='padding: 10px; text-align: center; color: #888;'>Carregando do Firebase...</td></tr>";
    document.getElementById("adminModal").style.display = "flex";

    db.ref('users').once('value', (snapshot) => {
        tbody.innerHTML = "";
        const usuariosObj = snapshot.val();

        if (!usuariosObj) {
            tbody.innerHTML = "<tr><td colspan='4' style='padding: 10px; text-align: center; color: #888;'>Nenhum usuário cadastrado na nuvem.</td></tr>";
            return;
        }

        const usuarios = Object.values(usuariosObj);

        usuarios.forEach(u => {
            let dataFormatada = "N/A";
            if (u.createdAt) {
                const dataObj = new Date(u.createdAt);
                dataFormatada = dataObj.toLocaleDateString('pt-PT') + " " + dataObj.toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' });
            }

            const totalAcessos = u.history ? u.history.length : 1;

            tbody.innerHTML += `
                <tr style="border-bottom: 1px solid #334155;">
                    <td style="padding: 10px;">${u.nickname || 'N/A'}</td>
                    <td style="padding: 10px; color: #38bdf8; font-weight: 500;">${u.contato || u.emailAuth || 'N/A'}</td>
                    <td style="padding: 10px; color: #cbd5e1;">${dataFormatada}</td>
                    <td style="padding: 10px; color: #22c55e; font-weight: bold;">${totalAcessos}x</td>
                </tr>
            `;
        });
    });
}

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/service-worker.js").catch((err) => {
      console.error("Erro ao registrar Service Worker:", err);
    });
  });
}

/* =========================================
   FORMULÁRIO DE CONTATO
   ========================================= */
async function enviarMensagemContato(event) {
    event.preventDefault();

    const form = document.getElementById("contactForm");
    const feedback = document.getElementById("mensagemContatoFeedback");
    const botao = form.querySelector('button[type="submit"]');
    if (botao.disabled) return;

    const nome = document.getElementById("contactName").value.trim();
    const email = document.getElementById("contactEmail").value.trim();
    const mensagem = document.getElementById("contactMessage").value.trim();

    if (!nome || !email || !mensagem || !form.checkValidity()) {
        feedback.style.color = "#f87171";
        feedback.textContent = "Preencha todos os campos corretamente.";
        return;
    }

    botao.disabled = true;
    feedback.style.color = "#94a3b8";
    feedback.textContent = "Enviando mensagem...";

    try {
        await db.ref("mensagens_contato").push({
            nome,
            email,
            mensagem,
            data: new Date().toISOString()
        });
        form.reset();
        feedback.style.color = "#22c55e";
        feedback.textContent = "Mensagem enviada com sucesso!";
    } catch (erro) {
        feedback.style.color = "#f87171";
        feedback.textContent = "Não foi possível enviar a mensagem. Tente novamente.";
        console.error("Erro ao enviar contato:", erro);
    } finally {
        botao.disabled = false;
    }
}

function fecharAdminModal() {
    const adminModal = document.getElementById("adminModal");
    if (adminModal) adminModal.style.display = "none";
}

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && document.getElementById("videoModal")?.style.display === "flex" && !document.fullscreenElement) {
        fecharVideo();
        return;
    }

    if (event.code === "F8" || (event.ctrlKey && event.shiftKey && event.key.toLowerCase() === "a")) {
        event.preventDefault();
        abrirPainelAdmin();
    }
});
document.addEventListener("DOMContentLoaded", () => {
    const mqMobile = window.matchMedia("(max-width: 768px)");
    const mobileSearchToggle = document.getElementById("mobileSearchToggle");
    const mobileSearchBar = document.getElementById("mobileSearchBar");
    const mobileSearchInput = document.getElementById("mobileSearchInput");
    const mobileSearchClose = document.getElementById("mobileSearchClose");
    const desktopSearchInput = document.getElementById("searchInput");

    function isMobileBusca() {
        return mqMobile.matches;
    }

    mobileSearchToggle?.addEventListener("click", () => {
        if (!isMobileBusca()) return;
        mobileSearchBar?.classList.toggle("hidden");
        if (mobileSearchBar && !mobileSearchBar.classList.contains("hidden")) {
            mobileSearchInput?.focus();
        }
    });

    mobileSearchInput?.addEventListener("input", (e) => {
        if (!isMobileBusca() || !desktopSearchInput) return;
        desktopSearchInput.value = e.target.value;
        filtrarPorBusca();
    });

    mobileSearchClose?.addEventListener("click", () => {
        if (!isMobileBusca()) return;
        if (mobileSearchInput) mobileSearchInput.value = "";
        if (desktopSearchInput) desktopSearchInput.value = "";
        mobileSearchBar?.classList.add("hidden");
        carregarVideos(listaDeVideos);
    });
});

let cliquesLogo = 0;
let tempoUltimoClique = 0;

function clicarLogoAdmin() {
    const agora = new Date().getTime();
    if (agora - tempoUltimoClique > 1200) {
        cliquesLogo = 1;
    } else {
        cliquesLogo++;
    }
    tempoUltimoClique = agora;

    if (cliquesLogo === 5) {
        cliquesLogo = 0;
        abrirPainelAdmin();
    }
}

function verificarGatilhoUrlAdmin() {
    const params = new URLSearchParams(window.location.search);
    if (params.get("admin") === "1" || window.location.hash.toLowerCase() === "#admin") {
        history.replaceState(null, "", window.location.pathname);
        abrirPainelAdmin();
    }
}
window.addEventListener("hashchange", verificarGatilhoUrlAdmin);

document.addEventListener("DOMContentLoaded", () => {
    const hist = document.getElementById("historiaSection");
    if (hist) hist.style.display = "none";

    garantirCampoArtigoHistoria();
    sincronizarSelectsHistoria();
    verificarGatilhoUrlAdmin();

    const logoTrigger = document.getElementById("logoAdminTrigger");
    if (logoTrigger) {
        let timerPress = null;
        logoTrigger.addEventListener("touchstart", () => {
            timerPress = setTimeout(() => abrirPainelAdmin(), 1500);
        }, { passive: true });
        logoTrigger.addEventListener("touchend", () => clearTimeout(timerPress));
        logoTrigger.addEventListener("touchmove", () => clearTimeout(timerPress));
    }
});

window.abrirAuthModal = abrirAuthModal;
window.fecharAuthModal = fecharAuthModal;
window.fecharVideo = fecharVideo;
window.fecharLive = fecharLive;
window.fecharProfileModal = fecharProfileModal;
window.mudarAba = mudarAba;
window.abrirPainelAdmin = abrirPainelAdmin;
window.fecharAdminModal = fecharAdminModal;
window.clicarLogoAdmin = clicarLogoAdmin;
window.realizarCadastro = realizarCadastro;
window.onSubmit = onSubmit;
window.realizarLogin = realizarLogin;
window.fazerLogout = fazerLogout;
window.atualizarPerfil = atualizarPerfil;
window.selecionarAvatarCadastro = selecionarAvatarCadastro;
window.carregarFotoCadastro = carregarFotoCadastro;
window.solicitarRedefinicaoFirebase = solicitarRedefinicaoFirebase;
window.abrirTransmissaoAoVivo = abrirTransmissaoAoVivo;
window.abrirVipModal = abrirVipModal;
window.fecharVipModal = fecharVipModal;
window.abrirChatModal = abrirChatModal;
window.fecharChatModal = fecharChatModal;
window.realizarAssinaturaVIP = realizarAssinaturaVIP;
window.mudarSalaChat = mudarSalaChat;
window.enviarMensagemChat = enviarMensagemChat;
window.enviarMensagemContato = enviarMensagemContato;
window.pedirCriacaoComunidade = pedirCriacaoComunidade;
window.cancelarAssinaturaVIP = cancelarAssinaturaVIP;
window.toggleMinhaListaHero = toggleMinhaListaHero;
window.voltarParaHome = voltarParaHome;
window.abrirHojeNaHistoria = abrirHojeNaHistoria;
window.irParaHojeHistoria = irParaHojeHistoria;
window.voltarHojeHistoria = voltarHojeHistoria;
window.mudarDiaHistoria = mudarDiaHistoria;
window.selecionarDiaMesSelect = selecionarDiaMesSelect;
window.sincronizarSelectsHistoria = sincronizarSelectsHistoria;
window.selecionarDataPicker = selecionarDataPicker;
window.abrirArtigoPorIndice = abrirArtigoPorIndice;
window.abrirArtigoModal = abrirArtigoModal;
window.fecharArtigoModal = fecharArtigoModal;
window.salvarEventoHistoria = salvarEventoHistoria;
window.carregarFichasHistoriaAdmin = carregarFichasHistoriaAdmin;
window.prepararEdicaoHistoria = prepararEdicaoHistoria;
window.cancelarEdicaoHistoria = cancelarEdicaoHistoria;
window.excluirFichaHistoria = excluirFichaHistoria;
