import wh from "./BrightTheme.json";
import bl from "./DarkTheme.json";
import ol from "./OliveTheme.json";
type themeProps={
    themeCode: "wh"|"bl"|"ol";
}
export async function ThemeController(theme: themeProps): Promise<Map<string, string>>{
    let obj: Record<string,string>;
    if(theme.themeCode==="wh"){
        obj=wh;
    }else if(theme.themeCode==="bl"){
        obj=bl;
    }
    else{
        obj=ol;
    }
    return new Map<string,string>(Object.entries(obj));
}