
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useOutletContext, useParams, useNavigate, useLocation } from 'react-router-dom';
import { getApiBaseUrl, isMobileTouchDevice } from '../../../helpers/config';
import { renderNumberDisplayRange, renderStep, renderUnit } from '../../../helpers/measurementHelper';
import { mapFontToClass } from '../../../helpers/displayHelper';
import CheckAuth from '../../../components/Account/CheckAuth';
import { Dropdown } from '../../UserControls/Dropdown/Dropdown';
import type { LayoutContext } from '../../Layout';
import Icon from '../../UserControls/Icons/icons';
import ButtonGrid from '../../UserControls/ButtonGrid/ButtonGrid';
import type { RecipeView } from '../../../types/Recipe/Recipe';
import type { PreviousPageNavigation } from '../../../types/Navigation/Navigation';
import Loader from '../../UserControls/Loader/Loader';
import FavoritesStar from '../../../components/UserControls/Favorites/FavoriteStar';
import BadgeList from '../../../components/UserControls/Badges/BadgeList';
import { isIOS, isAndroid } from '../../../helpers/config.jsx';
import '../../../grid-layout.css';
import './view.css';

const API_BASE = getApiBaseUrl();



interface Claims {
    FirstName?: string;
    UserId?: string;
    [key: string]: string | undefined;
}

interface AuthResult {
    auth: boolean;
    username?: string;
    claims?: Claims;
}

function View() {
    const { id } = useParams<{ id?: string }>();

    const navigate = useNavigate();
    const { setTitle, setBanner, setTitleBarSlot, previousPath } = useOutletContext<LayoutContext>();
    const location = useLocation();

    //const [restoredSearchTerm, setRestoredSearchTerm] = useState<string | null>(location.state?.searchTerm);
    const [restoredSearchTerm, setRestoredSearchTerm] = useState<string | null>(null);

    const [recipe, setRecipe] = useState<RecipeView | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [auth, setAuth] = useState<AuthResult | null>(null);
    const [measurementSystem, setMeasurementSystem] = useState<"Imperial" | "Metric" | null>(null);

    const [fontClass, setFontClass] = useState<string | null>(null);
    const [backgroundCardClass, setBackgroundCardClass] = useState<string | null>(null);

    const [backgroundPaperHolesClassUpper, setBackgroundPaperHolesClassUpper] = useState<string | null>(null);
    const [backgroundPaperHolesClassLower, setBackgroundPaperHolesClassLower] = useState<string | null>(null);

    const [backgroundPaperClassUpper, setBackgroundPaperClassUpper] = useState<string | null>(null);
    const [backgroundPaperClassLower, setBackgroundPaperClassLower] = useState<string | null>(null);

    const [notebookLayoutClass, setNotebookLayoutClass] = useState<string>("");

    const [ingredientLineSpacingClass, setIngredientLineSpacingClass] = useState<string | null>(null);
    const [stepLineSpacingClass, setStepLineSpacingClass] = useState<string | null>(null);
    const [subHeaderHeightClass, setSubHeaderHeightClass] = useState<string | null>(null);
    const [subHeaderOffsetClass, setSubHeaderOffsetClass] = useState<string | null>(null);
    const [stepSubHeaderTopOffsetClass, setStepSubHeaderTopOffsetClass] = useState<string | null>(null);
    const [fontColorClass, setFontColorClass] = useState<string | null>(null);
    const [recipeMarginLeft, setRecipeMarginLeft] = useState<string | null>(null);

    const [previousPageNavigation, setPreviousPathNavigation] = useState<PreviousPageNavigation | null>(null);
    const [isMyRecipe, setIsMyRecipe] = useState<boolean>(false);

    const [badgeRowHeight, setBadgeRowHeight] = useState<number>(50);

    const [descExpanded, setDescExpanded] = useState(false);
    const [descNeedsToggle, setDescNeedsToggle] = useState(false);
    const descRef = useRef<HTMLDivElement>(null);
    const descMeasureRef = useRef<HTMLDivElement>(null);

    const layoutClass = isMobileTouchDevice() ? "gof-view-mobile" : "gof-view-desktop";
    const gofHeight = 490 - badgeRowHeight;
    const innerlayoutClass = isMobileTouchDevice() ? "grid-page-row-height-mobile" : "grid-page-row-height-desktop";
    const isMobile = isMobileTouchDevice();
    //console.log("Previous location:", previousPath.current);

    //Set previous page navigation button correctly
    useEffect(() => {
        const prev = previousPath.current;
        if (!prev) return;

        const lower = prev.toLowerCase();
        let buttonText = "";
        let url = prev;

        // Special case: Steps should behave like MyRecipes
        if (lower.includes("steps")) {
            buttonText = "My Recipes";
            url = "/recipes/myrecipes";
        }
        else if (lower.includes("myrecipes")) {
            buttonText = "My Recipes";
        }
        else if (lower.includes("favorites")) {
            buttonText = "Favorites";
        }
        else if (lower.includes("search")) {
            buttonText = "Back to Search";
            if (restoredSearchTerm == null || restoredSearchTerm == "")
                setRestoredSearchTerm("<ALL/>");

        }
        else {
            buttonText = "Back";
        }

        setPreviousPathNavigation({ buttonText, url });

    }, [previousPath.current]);

    //console.log("Search: " + restoredSearchTerm);
    useEffect(() => {
        if (location.state?.searchTerm !== undefined) {
            setRestoredSearchTerm(location.state.searchTerm);
        }
    }, []);




    useEffect(() => {
        CheckAuth().then(setAuth);
    }, []);

    useEffect(() => {
        if (!auth) return;

        if (!auth.auth) {
            navigate('/signin');
            return;
        }


    }, [auth, navigate]);

    useEffect(() => {
        return () => {
            setBanner('');
            setTitleBarSlot(null);
        };
    }, [setTitleBarSlot]);

    useEffect(() => {
        setTitleBarSlot(<FavoritesStar recipeId={id} starLocation="title" />);
    }, [id]);

    useEffect(() => {
        const load = async () => {
            const r = await checkIsMyRecipe(id);
            setIsMyRecipe(r);
        };

        if (id) {
            load();
        }
    }, [id]);



    const checkIsMyRecipe = async (recipeId: string): Promise<boolean> => {
        const res = await fetch(`${API_BASE}/api/View/isMyRecipe/${recipeId}`, {
            method: "GET",
            credentials: "include"
        });

        if (!res.ok) {
            console.error("Failed to check recipe ownership");
            return false;
        }

        const data = await res.json();
        return data.isOwner === true;
    };



    useEffect(() => {
        async function load() {
            try {
                const res = await fetch(`${API_BASE}/api/View/${id}`, {
                    credentials: "include"
                });

                if (!res.ok) {
                    throw new Error(`Failed to load recipe ${id}`);
                }

                const data: RecipeView = await res.json();

                //need to write logic for this later when
                //implementing search other's recipes
                data.isMyRecipe = true;
                //console.log("Is My Recipe: " + data.isMyRecipe);
                //console.log("Recipe data: " + JSON.stringify(data));
                //console.log("Font: " + data.recipeFont);
                setRecipe(data);

                const value = data.measurementSystem;

                if (value === "Imperial") {
                    setMeasurementSystem("Imperial");
                } else if (value === "Metric") {
                    setMeasurementSystem("Metric");
                } else {
                    setMeasurementSystem(null);
                }
                //console.log("Measurement System: " + data.measurementSystem);
            } catch (err: any) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        }

        load();
    }, [id]);

    //Set title
    useEffect(() => {
        if (!loading && recipe?.name) {
            setTitle(recipe.name);
        }
    }, [recipe, loading, setTitle]);

    useEffect(() => {
        if (recipe?.recipeFont && recipe?.recipeBackground) {
            setFontClass(mapFontToClass(recipe.recipeFont));

            //setBackgroundCardClass(recipe.recipeFont == "Handwritten" ? "recipe-card-handwritten-font" : "panel");

            setBackgroundCardClass(
                recipe.recipeBackground === "Card"
                    ? "recipe-card-handwritten-font"
                    : recipe.recipeBackground === "NotebookPaper" || recipe.recipeBackground == "NotebookPaperColor"
                        ? ""
                        : "panel"
            );

            // setBackgroundPaperHolesClassUpper(
            //     recipe.recipeBackground === "NotebookPaper"
            //         ? "recipe-card-notebook-paper-holes-top"
            //         : ""
            // );

            // setBackgroundPaperHolesClassLower(
            //     recipe.recipeBackground === "NotebookPaper"
            //         ? "recipe-card-notebook-paper-holes-bottom"
            //         : ""
            // );

            // setBackgroundPaperClassUpper(
            //     recipe.recipeBackground === "NotebookPaper"
            //         ? "recipe-card-notebook-paper-top"
            //         : ""
            // );

            // setBackgroundPaperClassLower(
            //     recipe.recipeBackground === "NotebookPaper"
            //         ? "recipe-card-notebook-paper-bottom"
            //         : ""
            // );

            setBackgroundPaperHolesClassUpper(
                recipe.recipeBackground === "NotebookPaper"
                    ? "recipe-card-notebook-paper-holes-top"
                    : recipe.recipeBackground === "NotebookPaperColor"
                        ? "recipe-card-notebook-paper-color-holes-top"
                        : ""
            );

            setBackgroundPaperHolesClassLower(
                recipe.recipeBackground === "NotebookPaper"
                    ? "recipe-card-notebook-paper-holes-bottom"
                    : recipe.recipeBackground === "NotebookPaperColor"
                        ? "recipe-card-notebook-paper-color-holes-bottom"
                        : ""
            );

            setBackgroundPaperClassUpper(
                recipe.recipeBackground === "NotebookPaper"
                    ? "recipe-card-notebook-paper-top"
                    : recipe.recipeBackground === "NotebookPaperColor"
                        ? "recipe-card-notebook-paper-color-top"
                        : ""
            );

            setBackgroundPaperClassLower(
                recipe.recipeBackground === "NotebookPaper"
                    ? "recipe-card-notebook-paper-bottom"
                    : recipe.recipeBackground === "NotebookPaperColor"
                        ? "recipe-card-notebook-paper-color-bottom"
                        : ""
            );

            var isAndroidDevice = isAndroid();
            var isIosDevice = isIOS();
            var isDesktopDevice = !isAndroidDevice && !isIosDevice;

            setIngredientLineSpacingClass(
                isIosDevice || isDesktopDevice
                    ? "ingredients-line-spacing"
                    : isAndroidDevice && recipe.recipeFont === "SansSerif"
                        ? "ingredients-line-spacing-sans-serif"
                        : isAndroidDevice && recipe.recipeFont === "Handwritten"
                            ? "ingredients-line-spacing-handwritten"
                            : "ingredients-line-spacing"
            );

            setStepLineSpacingClass(
                isIosDevice || isDesktopDevice
                    ? "step-line-spacing"
                    : isAndroidDevice && recipe.recipeFont === "SansSerif"
                        ? "step-line-spacing-sans-serif"
                        : isAndroidDevice && recipe.recipeFont === "Handwritten"
                            ? "step-line-spacing-handwritten"
                            : "step-line-spacing"
            );

            // setSubHeaderHeightClass(
            //     isIosDevice || isDesktopDevice
            //         ? "sub-header-line-spacing"
            //         : isAndroidDevice && recipe.recipeFont === "SansSerif"
            //             ? "sub-header-line-spacing-sans-serif"
            //             : isAndroidDevice && recipe.recipeFont === "Handwritten"
            //                 ? "sub-header-line-spacing-handwritten"
            //                 : "sub-header-line-spacing"
            // )

            setSubHeaderHeightClass(
                isIosDevice
                    ? "sub-header-line-spacing"
                    : isDesktopDevice && recipe.recipeFont === "SansSerif"
                        ? "sub-header-line-spacing-sans-serif-desktop"
                        : isDesktopDevice && recipe.recipeFont === "Handwritten"
                            ? "sub-header-line-spacing-handwritten-desktop"
                            : isAndroidDevice && recipe.recipeFont === "SansSerif"
                                ? "sub-header-line-spacing-sans-serif"
                                : isAndroidDevice && recipe.recipeFont === "Handwritten"
                                    ? "sub-header-line-spacing-handwritten"
                                    : "sub-header-line-spacing"
            )

            // setSubHeaderOffsetClass(
            //     isIosDevice || isDesktopDevice
            //         ? "sub-header-offset"
            //         : isAndroidDevice && recipe.recipeFont === "SansSerif"
            //             ? "sub-header-offset-sans-serif"
            //             : isAndroidDevice && recipe.recipeFont === "Handwritten"
            //                 ? "sub-header-offset-handwritten"
            //                 : "sub-header-offset"
            // )

            setStepSubHeaderTopOffsetClass(
                isIosDevice || isDesktopDevice
                    ? "step-sub-header-top-offset"
                    : isAndroidDevice && recipe.recipeFont === "SansSerif"
                        ? "step-sub-header-top-offset-sans-serif"
                        : isAndroidDevice && recipe.recipeFont === "Handwritten"
                            ? "step-sub-header-top-offset-handwritten"
                            : "step-sub-header-top-offset"
            )

            setSubHeaderOffsetClass(
                isIosDevice
                    ? "sub-header-offset"
                    : isDesktopDevice && recipe.recipeFont === "SansSerif"
                        ? "sub-header-offset-sans-serif-desktop"
                        : isDesktopDevice && recipe.recipeFont === "Handwritten"
                            ? "sub-header-offset-handwritten-desktop"
                            : isAndroidDevice && recipe.recipeFont === "SansSerif"
                                ? "sub-header-offset-sans-serif"
                                : isAndroidDevice && recipe.recipeFont === "Handwritten"
                                    ? "sub-header-offset-handwritten"
                                    : "sub-header-offset"
            )

            // setStepSubHeaderTopOffsetClass(
            //     isIosDevice
            //         ? "step-sub-header-top-offset"
            //         : isDesktopDevice && recipe.recipeFont === "SansSerif"
            //             ? "step-sub-header-top-offset-sans-serif-desktop"
            //             : isDesktopDevice && recipe.recipeFont === "Handwritten"
            //                 ? "step-sub-header-top-offset-handwritten-desktop"
            //                 : isAndroidDevice && recipe.recipeFont === "SansSerif"
            //                     ? "step-sub-header-top-offset-sans-serif"
            //                     : isAndroidDevice && recipe.recipeFont === "Handwritten"
            //                         ? "step-sub-header-top-offset-handwritten"
            //                         : "step-sub-header-top-offset"
            // )

            setFontColorClass(
                recipe.recipeBackground == "NotebookPaper"
                    ? "font-color-class"
                    : recipe.recipeBackground == "NotebookPaperColor"
                        ? "font-color-class-colored"
                        : ""
            );

            setRecipeMarginLeft(
                recipe.recipeBackground === "NotebookPaper" ||
                    recipe.recipeBackground === "NotebookPaperColor"
                    ? (isIosDevice ? "28px" : "22px")
                    : "0px"
            );

            setNotebookLayoutClass(
                recipe.recipeBackground === "NotebookPaper" ||
                    recipe.recipeBackground === "NotebookPaperColor"
                    ? "notebook-layout"
                    : ""
            );


        }
    }, [recipe?.recipeFont]);

    //const fontClass = getFontClass(recipe?.recipeFont);
    //console.log("Font class: " + fontClass);

    const handlePrint = () => {
        window.print();
    }

    const buttonGridConfig = useMemo(() => [
        {
            text: previousPageNavigation?.buttonText,
            url: previousPageNavigation?.url,
            type: "button" as const,
            mobileSlot: 2,
            desktopSlot: 3,
            navigateOptions: {
                state: { searchTerm: restoredSearchTerm }
            }
        },
        {
            text: "Print",
            onClick: handlePrint,
            type: "button" as const,
            icon: <Icon name="print" />,
            mobileSlot: 3,
            desktopSlot: 5
        }
    ], [previousPageNavigation, restoredSearchTerm]);


    // Calculate usable width
    const [usableWidth, setUsableWidth] = useState<number>(window.innerWidth * 0.92);

    const scrollbarWidth = isMobileTouchDevice() ? 0 : 20;
    const pixelsPerCharacter = [8, 8];

    useEffect(() => {
        if (!recipe || !recipe.description) return;

        // Determine px per character based on font
        const pixelsPerCharacterFinal =
            recipe.recipeFont === "Handwritten"
                ? pixelsPerCharacter[1]
                : pixelsPerCharacter[0];

        // Calculate how many characters fit on one line
        const charsPerLine = usableWidth / pixelsPerCharacterFinal;

        const scrollbarAdjustment = scrollbarWidth * 8 / charsPerLine;

        // Determine if toggle is needed
        if (recipe.description.length + scrollbarAdjustment < charsPerLine * 2) {
            setDescNeedsToggle(false);
            setDescExpanded(false);
        } else {
            setDescNeedsToggle(true);
        }
    }, [recipe, usableWidth]);

    useEffect(() => {
        const handleResize = () => {
            setUsableWidth(window.innerWidth * 0.92);
        };

        window.addEventListener("resize", handleResize);

        return () => {
            window.removeEventListener("resize", handleResize);
        };
    }, []);


    // useEffect(() => {
    //     if (!recipe || !descMeasureRef.current) return;

    //     const measureEl = descMeasureRef.current;

    //     // Height of two lines — you can refine this later
    //     const twoLineHeight = 2.8 * 16 / 16;

    //     if (measureEl.scrollHeight > twoLineHeight) {
    //         setDescNeedsToggle(true);
    //     } else {
    //         setDescNeedsToggle(false);
    //         setDescExpanded(false);
    //     }
    // }, [recipe]);


    if (measurementSystem === null || fontClass === null) return <div><Loader message="Loading recipe ..." /></div>;

    if (auth === null) return <div><Loader message="Loading recipe ..." /></div>;
    if (!auth.auth) return null;


    return (
        <>


            <div className="content-holder-desktop" >
                {/* <div className="content-inner-desktop "> */}
                <div className={`content-inner-desktop `}>
                    <div style={{ height: badgeRowHeight }}>
                        <div className="d-flex align-items-center pb-3 fw-bold ">
                            <BadgeList badges={recipe.categoryNames} badgeRowHeight={badgeRowHeight} setBadgeRowHeight={setBadgeRowHeight} />
                            {isMyRecipe && (
                                <div className="d-flex align-items-center ms-auto pt-1 d-print-none">
                                    <span className="me-2">Recipe Settings</span>

                                    <button
                                        type="button"
                                        className="button button-icon d-print-none"
                                        onClick={() => navigate(`/recipes/recipesettings/${recipe.id}`)}
                                    >
                                        {isMobile ? (
                                            <Icon name="pencil" marginLeft={4} />
                                        ) : (
                                            <Icon name="pencil" marginLeft={1} marginTop={-2} />
                                        )}
                                    </button>
                                </div>
                            )}

                        </div>

                    </div>
                    <div className={`${backgroundCardClass} ${fontColorClass}`}>
                        {/*INSERT CONTENT HERE */}

                        <div
                            className={`grid-overflow-box gof-row-view view-recipe-outline
                                ${fontClass} ${notebookLayoutClass}`}
                            style={{ height: gofHeight }}
                        >
                            <div className="d-flex flex-row w-100 align-items-stretch notebook-upper-section">
                                <div
                                    className={`pt-4 flex-shrink-0 ${backgroundPaperHolesClassUpper}`}
                                    style={{ width: "30px" }}
                                >

                                </div>
                                <div className={` pt-4 flex-grow-1 ${backgroundPaperClassUpper}`}
                                    style={{ paddingLeft: `calc(${recipeMarginLeft} + 10px)`, paddingRight: "10px" }}>
                                    <div className={`recipe-description ${descExpanded ? "expanded" : "collapsed"}`}
                                    >
                                        {recipe.description}
                                    </div>

                                    {recipe.description && recipe.description.length > 0 && descNeedsToggle && (
                                        <button
                                            className="desc-toggle-btn"
                                            onClick={() => setDescExpanded(prev => !prev)}
                                        >
                                            {descExpanded ? "Show less" : "Show more"}
                                        </button>
                                    )}
                                </div>
                            </div>




                            <div className={`d-flex row align-items-start
                                ${innerlayoutClass} notebook-lower-section`}>
                                <div className="d-flex flex-row w-100 align-items-stretch notebook-lower-inner">
                                    <div
                                        className={`pt-4 flex-shrink-0 ${backgroundPaperHolesClassLower}`}
                                        style={{ width: "30px" }}
                                    >

                                    </div>
                                    <div className={`d-flex row mx-0 align-items-start pt-4 flex-grow-1 ${backgroundPaperClassLower}`}>
                                        {/* Ingredients Column */}
                                        <div className={`col-md-6 col-12 pt-2`}>
                                            <div

                                                className={`d-flex align-items-center fw-bold  ${subHeaderHeightClass}`}>
                                                <span
                                                    style={{ paddingLeft: recipeMarginLeft }}
                                                    className="me-2">Ingredients</span>

                                                {isMyRecipe && (
                                                    <div className="d-print-none">
                                                        <button
                                                            type="button"
                                                            className="button button-icon"
                                                            onClick={() => navigate(`/recipes/ingredients/${recipe.id}`)}
                                                        >
                                                            {isMobile ? (
                                                                <Icon name="pencil" marginLeft={4} />
                                                            ) : (
                                                                <Icon name="pencil" marginLeft={1} marginTop={-2} />
                                                            )}
                                                        </button>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Forces vertical block flow and resets padding for bullet indents */}

                                            {recipe?.ingredients && recipe.ingredients.length > 0 ? (
                                                <ul
                                                    style={{ display: "block", paddingLeft: recipeMarginLeft, paddingRight: "2px", listStyleType: "disc" }}
                                                    className={`m-0  ${subHeaderOffsetClass}`}
                                                >
                                                    {recipe.ingredients
                                                        .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
                                                        .map((ingredient) => (
                                                            <li
                                                                key={ingredient.id}
                                                                style={{ display: "list-item", width: "100%" }}
                                                                className={`text-specified ${fontColorClass} ${ingredientLineSpacingClass}`}
                                                            >
                                                                <span
                                                                    dangerouslySetInnerHTML={{
                                                                        __html: renderNumberDisplayRange(
                                                                            ingredient.quantity.toString(),
                                                                            ingredient.quantityMax.toString(),
                                                                            measurementSystem,
                                                                            recipe.recipeFont,
                                                                            true
                                                                        ),
                                                                    }}
                                                                />
                                                                &nbsp;{renderUnit(ingredient.unit)}{ingredient.description}
                                                                {ingredient.instructions && (
                                                                    ` (${ingredient.instructions})`
                                                                )}
                                                            </li>
                                                        ))}
                                                </ul>
                                            ) : (
                                                <div className="text-start">
                                                    No ingredients found.  Start adding some.
                                                </div>
                                            )}


                                        </div>

                                        {/* Steps Column */}
                                        <div className={`col-md-6 col-12 pt-2 ${stepSubHeaderTopOffsetClass}`}>
                                            <div className={`d-flex align-items-center fw-bold ${subHeaderHeightClass} `}>
                                                <span
                                                    style={{ paddingLeft: recipeMarginLeft }}
                                                    className="me-2">Steps</span>

                                                {isMyRecipe && (
                                                    <div className="d-print-none">
                                                        <button
                                                            type="button"
                                                            className="button button-icon"
                                                            onClick={() => navigate(`/recipes/steps/${recipe.id}`)}
                                                        >
                                                            {isMobile ? (
                                                                <Icon name="pencil" marginLeft={4} />
                                                            ) : (
                                                                <Icon name="pencil" marginLeft={1} marginTop={-2} />
                                                            )}
                                                        </button>
                                                    </div>
                                                )}
                                            </div>

                                            {recipe?.steps && recipe.steps.length > 0 ? (
                                                <ol
                                                    style={{ paddingLeft: recipeMarginLeft, paddingRight: "2px" }}
                                                    className={`m-0 ${subHeaderOffsetClass} `}
                                                >
                                                    {recipe.steps
                                                        .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
                                                        .map((step) => (
                                                            <li
                                                                key={step.id}
                                                                className={`text-specified ${fontColorClass} ${stepLineSpacingClass}`}
                                                                dangerouslySetInnerHTML={{
                                                                    __html: renderStep(step.description, recipe.recipeFont)
                                                                }}
                                                            />
                                                        ))}
                                                </ol>
                                            ) : (
                                                <div className="text-start">
                                                    No steps found. Start adding some.
                                                </div>
                                            )}


                                        </div>
                                    </div>
                                </div>

                            </div>
                        </div>
                    </div>





                </div>
            </div>

            {/* BUTTON SLOT FEATURE */}
            <ButtonGrid buttons={buttonGridConfig} />

        </>
    );
}

export default View;