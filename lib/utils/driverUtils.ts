// 모든 팀 로고
import McLarenLogo from "@/assets/img/teamLogo/McLaren.webp";
import MercedesLogo from "@/assets/img/teamLogo/Mercedes.svg";
import RedBullLogo from "@/assets/img/teamLogo/RedBull.svg";
import FerrariLogo from "@/assets/img/teamLogo/Ferrari.svg";
import WilliamsLogo from "@/assets/img/teamLogo/Williams.svg";
import AstonMartinLogo from "@/assets/img/teamLogo/Martin.png";
import HaasLogo from "@/assets/img/teamLogo/Haas.svg";
import AlpineLogo from "@/assets/img/teamLogo/Alpine.png";
import RacingBullsLogo from "@/assets/img/teamLogo/RacingBulls.png";
import AudiLogo from "@/assets/img/teamLogo/Audi.webp";
import CadillacLogo from "@/assets/img/teamLogo/Cadillac.png";

// 모든 서킷 이미지 (OpenF1 위치 데이터로 만든 윤곽 SVG, 2026 시즌 23곡)
import AlbertParkCircuit from "@/assets/img/circuit/albert_park.svg";
import ShanghaiCircuit from "@/assets/img/circuit/shanghai.svg";
import SuzukaCircuit from "@/assets/img/circuit/suzuka.svg";
import MiamiCircuit from "@/assets/img/circuit/miami.svg";
import VilleneuveCircuit from "@/assets/img/circuit/villeneuve.svg";
import MonacoCircuit from "@/assets/img/circuit/monaco.svg";
import CatalunyaCircuit from "@/assets/img/circuit/catalunya.svg";
import RedBullRingCircuit from "@/assets/img/circuit/red_bull_ring.svg";
import SilverstoneCircuit from "@/assets/img/circuit/silverstone.svg";
import SpaCircuit from "@/assets/img/circuit/spa.svg";
import HungaroringCircuit from "@/assets/img/circuit/hungaroring.svg";
import ZandvoortCircuit from "@/assets/img/circuit/zandvoort.svg";
import MonzaCircuit from "@/assets/img/circuit/monza.svg";
import MadringCircuit from "@/assets/img/circuit/madring.svg";
import BakuCircuit from "@/assets/img/circuit/baku.svg";
import SepangCircuit from "@/assets/img/circuit/sepang.svg";
import MarinaBayCircuit from "@/assets/img/circuit/marina_bay.svg";
import AmericasCircuit from "@/assets/img/circuit/americas.svg";
import RodriguezCircuit from "@/assets/img/circuit/rodriguez.svg";
import InterlagosCircuit from "@/assets/img/circuit/interlagos.svg";
import VegasCircuit from "@/assets/img/circuit/vegas.svg";
import LosailCircuit from "@/assets/img/circuit/losail.svg";
import YasMarinaCircuit from "@/assets/img/circuit/yas_marina.svg";
import BahrainCircuit from "@/assets/img/circuit/bahrain.svg";
import JeddahCircuit from "@/assets/img/circuit/jeddah.svg";
import IstanbulCircuit from "@/assets/img/circuit/istanbul.svg";
import PortimaoCircuit from "@/assets/img/circuit/portimao.svg";

// 모든 국기 이미지
import AustraliaFlag from "@/assets/img/flag/Australia.webp";
import ChinaFlag from "@/assets/img/flag/ChinaFlag.svg";
import JapanFlag from "@/assets/img/flag/JapanFlag.png";
import BahrainFlag from "@/assets/img/flag/BahrainFlag.svg";
import SaudiArabiaFlag from "@/assets/img/flag/Saudi.svg";
import AmericaFlag from "@/assets/img/flag/America.png";
import SpainFlag from "@/assets/img/flag/SpainFlag.svg";
import MonacoFlag from "@/assets/img/flag/MonacoFlag.svg";
import CanadaFlag from "@/assets/img/flag/CanadaFlag.png";
import QatarFlag from "@/assets/img/flag/QatarFlag.svg";
import AbuDhabiFlag from "@/assets/img/flag/AbuDhabiFlag.svg";
import AustriaFlag from "@/assets/img/flag/AustriaFlag.png";
import ItalyFlag from "@/assets/img/flag/ItalyFlag.webp";
import NetherlandsFlag from "@/assets/img/flag/NetherlandsFlag.webp";
import SingaporeFlag from "@/assets/img/flag/SingaporeFlag.webp";
import BelgiumFlag from "@/assets/img/flag/BelgiumFlag.jpg";
import HungaryFlag from "@/assets/img/flag/HungaryFlag.webp";
import MalaysiaFlag from "@/assets/img/flag/MalaysiaFlag.png";
import MexicoFlag from "@/assets/img/flag/MexicoFlag.png";
import AzerbaijanFlag from "@/assets/img/flag/AzerbaijanFlag.svg";
import BrazilFlag from "@/assets/img/flag/BrazilFlag.webp";
import UkFlag from "@/assets/img/flag/UKFlag.webp";
import TurkeyFlag from "@/assets/img/flag/TurkeyFlag.webp";
import PortugalFlag from "@/assets/img/flag/PortugalFlag.webp";

export const getCircuitImageUrl = (circuit_name: string) => {
  switch (circuit_name) {
    case "albert_park":
      return AlbertParkCircuit.src;
    case "shanghai":
      return ShanghaiCircuit.src;
    case "suzuka":
      return SuzukaCircuit.src;
    case "miami":
      return MiamiCircuit.src;
    case "gilles_villeneuve":
    case "villeneuve":
      return VilleneuveCircuit.src;
    case "monaco":
      return MonacoCircuit.src;
    case "montmelo":
    case "catalunya":
      return CatalunyaCircuit.src;
    case "austria":
    case "red_bull_ring":
      return RedBullRingCircuit.src;
    case "silverstone":
      return SilverstoneCircuit.src;
    case "spa":
      return SpaCircuit.src;
    case "hungaroring":
      return HungaroringCircuit.src;
    case "zandvoort":
      return ZandvoortCircuit.src;
    case "monza":
      return MonzaCircuit.src;
    case "madring":
      return MadringCircuit.src;
    case "baku":
      return BakuCircuit.src;
    case "sepang":
      return SepangCircuit.src;
    case "marina_bay":
      return MarinaBayCircuit.src;
    case "americas":
      return AmericasCircuit.src;
    case "rodriguez":
      return RodriguezCircuit.src;
    case "interlagos":
      return InterlagosCircuit.src;
    case "vegas":
      return VegasCircuit.src;
    case "lusail":
    case "losail":
      return LosailCircuit.src;
    case "yas_marina":
      return YasMarinaCircuit.src;
    case "bahrain":
      return BahrainCircuit.src;
    case "jeddah":
      return JeddahCircuit.src;
    case "istanbul":
      return IstanbulCircuit.src;
    case "portimao":
    case "algarve":
      return PortimaoCircuit.src;
    default:
      return "";
  }
};

export const getCircuitName = (circuit_name: string) => {
  switch (circuit_name) {
    case "lusail":
    case "losail":
    case "Lusail":
      return "루살 서킷";
    case "yas_marina":
      return "야스 마리나 서킷";
    case "albert_park":
    case "Melbourne":
      return "알베르트 파크 서킷";
    case "shanghai":
      return "상하이 서킷";
    case "suzuka":
      return "스즈카 서킷";
    case "bahrain":
      return "바레인 서킷";
    case "miami":
    case "Miami Gardens":
      return "마이애미 서킷";
    case "gilles_villeneuve":
    case "villeneuve":
      return "질 빌뇌브 서킷";
    case "monaco":
      return "모나코 서킷";
    case "montmelo":
    case "catalunya":
    case "Barcelona":
      return "카탈루냐 서킷";
    case "imola":
      return "이몰라 서킷";
    case "spa":
    case "Spa-Francorchamps":
      return "스파 서킷";
    case "silverstone":
      return "실버스톤 서킷";
    case "hungaroring":
      return "헝가리 서킷";
    case "zandvoort":
      return "잔드보르트 서킷";
    case "monza":
    case "Monza":
      return "몬자 서킷";
    case "baku":
      return "바쿠 서킷";
    case "jeddah":
      return "제다 코니시 서킷";
    case "red_bull_ring":
      return "레드불 링";
    case "madring":
    case "Kuala Lumpur":
      return "마드링 서킷";
    case "sepang":
      return "세팡 서킷";
    case "marina_bay":
      return "마리나 베이 서킷";
    case "americas":
      return "서킷 오브 디 아메리카스";
    case "rodriguez":
    case "Mexico City":
      return "에르마노스 로드리게스 서킷";
    case "interlagos":
      return "인터라고스 서킷";
    case "vegas":
      return "라스베이거스 스트리트 서킷";
    case "portimao":
    case "algarve":
      return "알가르브 서킷";
    case "istanbul":
      return "이스탄불 서킷";

    default:
      return "";
  }
};

export const getCountryFlagUrl = (country_name: string) => {
  switch (country_name) {
    case "Australia":
      return AustraliaFlag.src;
    case "China":
      return ChinaFlag.src;
    case "Japan":
      return JapanFlag.src;
    case "Bahrain":
      return BahrainFlag.src;
    case "Saudi Arabia":
      return SaudiArabiaFlag.src;
    case "United States":
      return AmericaFlag.src;
    case "Spain":
      return SpainFlag.src;
    case "Monaco":
      return MonacoFlag.src;
    case "Canada":
      return CanadaFlag.src;
    case "Qatar":
      return QatarFlag.src;
    case "Abu Dhabi":
      return AbuDhabiFlag.src;
    case "Austria":
      return AustriaFlag.src;
    case "Italy":
      return ItalyFlag.src;
    case "Netherlands":
      return NetherlandsFlag.src;
    case "Singapore":
      return SingaporeFlag.src;

    case "Hungary":
      return HungaryFlag.src;
    case "Belgium":
      return BelgiumFlag.src;
    case "Japan":
      return JapanFlag.src;

    case "Malaysia":
      return MalaysiaFlag.src;
    case "Mexico":
      return MexicoFlag.src;
    case "Azerbaijan":
      return AzerbaijanFlag.src;
    case "Brazil":
      return BrazilFlag.src;
    case "United Kingdom":
      return UkFlag.src;
    case "United Arab Emirates":
      return AbuDhabiFlag.src;
    case "Turkey":
      return TurkeyFlag.src;
    case "Portugal":
      return PortugalFlag.src;
  }
};


export const getDriverName = (driver_number: number | null | undefined) => {
  if (driver_number == null) {
    return "";
  }
  switch (driver_number) {
    case 3:
      return "막스 베르스타펜";
    case 33:
      return "막스 베르스타펜";
    case 22:
      return "유키 츠노다";
    case 63:
      return "조지 러셀";
    case 12:
      return "키미 안토넬리";
    case 55:
      return "카를로스 사인츠";
    case 23:
      return "알렉스 알본";
    case 44:
      return "루이스 해밀턴";
    case 16:
      return "샤를 르클레르";
    case 14:
      return "페르난도 알론소";
    case 18:
      return "랜스 스트롤";
    case 31:
      return "에스테반 오콘";
    case 87:
      return "올리버 베어먼";
    case 5:
      return "가브리에우 보르툴레투";
    case 27:
      return "니코 휠켄베르그";
    case 10:
      return "피에르 가슬리";
    case 43:
      return "프란코 콜라핀토";
    case 6:
      return "아이작 하자르";
    case 41:
      return "아비드 린드블라드";
    case 36:
      return "이와사 아유무";
    case 30:
      return "리암 로슨";
    case 81:
      return "오스카 피아스트리";
    case 1:
    case 4:
      return "랜도 노리스";
    case 11:
      return "세르히오 페레즈";
    case 77:
      return "발테리 보타스";

    case 51:
      return "라파엘 카마라";

    default:
      return "테스트 드라이버";
  }
};

export const getDriverChampionName = (driver_code: string) => {
  switch (driver_code) {
    case "VER":
    case "max_verstappen":
      return "막스 베르스타펜";
    case "TSU":
    case "tsunoda":
      return "유키 츠노다";
    case "ANT":
    case "antonelli":
      return "키미 안토넬리";
    case "RUS":
    case "russell":
      return "조지 러셀";
    case "NOR":
    case "norris":
      return "랜도 노리스";
    case "PIA":
    case "piastri":
      return "오스카 피아스트리";
    case "SAI":
    case "sainz":
      return "카를로스 사인츠";
    case "ALB":
    case "albon":
      return "알렉스 알본";
    case "HAM":
    case "hamilton":
      return "루이스 해밀턴";
    case "LEC":
    case "leclerc":
      return "샤를 르클레르";
    case "ALO":
    case "alonso":
      return "페르난도 알론소";
    case "STR":
    case "stroll":
      return "랜스 스트롤";
    case "OCO":
    case "ocon":
      return "에스테반 오콘";
    case "BEA":
    case "bearman":
      return "올리버 베어먼";
    case "BOR":
    case "bortoleto":
      return "가브리엘 보르토레토";
    case "HUL":
    case "hulkenberg":
      return "니코 휠켄베르그";
    case "GAS":
    case "gasly":
      return "피에르 가슬리";
    case "COL":
    case "colapinto":
      return "프란코 콜라핀토";
    case "HAD":
    case "hadjar":
      return "아이작 하자르";
    case "LAW":
    case "lawson":
      return "리암 로슨";
    case "DOO":
    case "doohan":
      return "잭 두한";
    case "LIN":
      return "아비드 린드블라드";
    case "PER":
    case "perez":
      return "세르히오 페레즈";
    case "BOT":
    case "bottas":
      return "발테리 보타스";
    case "CAM":
      return "라파엘 카마라";

    default:
      return "";
  }
};

export const getTeamName = (driver_number: number | null | undefined) => {
  if (driver_number == null) {
    return "";
  }
  switch (driver_number) {
    case 1:
      return "맥라렌";
    case 3:
      return "레드불";
    case 33:
      return "레드불";
    case 22:
      return "레드불";
    case 12:
      return "메르세데스";
    case 63:
      return "메르세데스";
    case 4:
      return "맥라렌";
    case 81:
      return "맥라렌";
    case 55:
      return "윌리엄스";
    case 23:
      return "윌리엄스";
    case 44:
      return "페라리";
    case 16:
      return "페라리";
    case 14:
      return "애스턴 마틴";
    case 18:
      return "애스턴 마틴";
    case 87:
      return "하스";
    case 51:
      return "하스";

    case 5:
      return "아우디";
    case 27:
      return "아우디";
    case 10:
      return "알핀";
    case 43:
      return "알핀";
    case 6:
      return "레드불";
    case 30:
    case 36:
    case 41:
      return "레이싱 불스";
    case 11:
    case 77:
      return "케딜락";

    default:
      return driver_number.toString();
  }
};

export const getTeamColor = (driver_number: number | null | undefined) => {
  if (driver_number == null) {
    return "#1E293B";
  }
  switch (driver_number) {
    // Red Bull
    case 3:
    case 6:
    case 33:
    case 22:
      return "#1E41FF";
    // Mercedes
    case 12:
    case 63:
      return "#00D2BE";
    // McLaren
    case 1:
    case 4:
    case 81:
      return "#FF8000";
    // Ferrari
    case 44:
    case 16:
      return "#D40000";
    // Williams
    case 55:
    case 23:
      return "#00A3E0";
    // Aston Martin
    case 14:
    case 18:
      return "#006F62";
    // Haas
    case 51:
    case 87:
      return "gray";
    // Kick Sauber
    case 5:
    case 27:
      return "#fd2e00";
    // Alpine
    case 10:
    case 43:
      return "#FF009C";
    // Racing Bulls
    case 36:
    case 41:
    case 30:
      return "#e3e3e4";
    default:
      return "#1E293B";
  }
};

export const getConstructorTeamColor = (team_name: string) => {
  switch (team_name) {
    case "Red Bull Racing":
      return "#1E41FF";
    case "Mercedes Formula 1 Team":
      return "#00D2BE";
    case "McLaren Formula 1 Team":
      return "#FF8000";
    case "Scuderia Ferrari":
    case "ferrari":
      return "#D40000";
    case "Williams Racing":
      return "#00A3E0";
    case "Aston Martin F1 Team":
      return "#006F62";
    case "Haas F1 Team":
      return "gray";
    case "Audi Revolut F1 Team":
      return "red";
    case "Alpine F1 Team":
      return "#FF009C";
    case "RB F1 Team":
      return "#e3e3e4";
    case "Cadillac Formula 1 Team":
      return "black";
  }
};

export const getTeamLogoUrl = (driver_number: number | null | undefined) => {
  if (driver_number == null) {
    return "";
  }
  switch (driver_number) {
    case 3:
    case 22:
    case 33:
    case 6:
      return RedBullLogo.src;
    case 12:
    case 63:
      return MercedesLogo.src;
    case 1:
    case 4:
    case 81:
      return McLarenLogo.src;
    case 44:
    case 16:
      return FerrariLogo.src;
    case 55:
    case 23:
      return WilliamsLogo.src;
    case 14:
    case 18:
      return AstonMartinLogo.src;
    case 51:
    case 87:
      return HaasLogo.src;
    case 5:
    case 27:
      return AudiLogo.src;
    case 10:
    case 43:
      return AlpineLogo.src;
    case 41:
    case 36:
    case 30:
      return RacingBullsLogo.src;

    case 11:
    case 77:
      return CadillacLogo.src;
    default:
      return "";
  }
};

export const getConstructorTeamLogoUrl = (team_name: string) => {
  switch (team_name) {
    case "Red Bull Racing":
      return RedBullLogo.src;
    case "Mercedes Formula 1 Team":
      return MercedesLogo.src;
    case "McLaren Formula 1 Team":
      return McLarenLogo.src;
    case "Scuderia Ferrari":
    case "ferrari":
      return FerrariLogo.src;
    case "Williams Racing":
      return WilliamsLogo.src;
    case "Aston Martin F1 Team":
      return AstonMartinLogo.src;
    case "Haas F1 Team":
      return HaasLogo.src;
    case "Sauber F1 Team":
      return AudiLogo.src;
    case "Alpine F1 Team":
      return AlpineLogo.src;
    case "RB F1 Team":
      return RacingBullsLogo.src;
    case "Audi Revolut F1 Team":
      return AudiLogo.src;
    case "Cadillac Formula 1 Team":
      return CadillacLogo.src;
  }
};

export const getConstructorTeamName = (team_name: string) => {
  switch (team_name) {
    case "Red Bull Racing":
      return "레드불";
    case "Mercedes Formula 1 Team":
      return "메르세데스";
    case "McLaren Formula 1 Team":
      return "맥라렌";
    case "Scuderia Ferrari":
      return "페라리";
    case "Williams Racing":
      return "윌리엄스";
    case "Aston Martin F1 Team":
      return "에스턴 마틴";
    case "Haas F1 Team":
      return "하스";
    case "Sauber F1 Team":
      return "아우디";
    case "Alpine F1 Team":
      return "알핀";
    case "RB F1 Team":
      return "레이싱 불스";
    case "Audi Revolut F1 Team":
      return "아우디";
    case "Cadillac F1 Team":
      return "캐딜락";
    default:
      return team_name;
  }
};



