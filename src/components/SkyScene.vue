<template>
    <div class="sky" aria-hidden="true">
        <svg viewBox="0 0 1440 500" preserveAspectRatio="xMidYMax slice">
            <defs>
                <path
                    id="puff"
                    d="M12 79Q-5 76 5 61Q14 46 39 47Q47 11 89 18Q122-14 158 10Q177 20 182 46Q213 36 221 56Q264 56 258 72Q255 80 239 79Z"
                />
            </defs>
            <g fill="#fff" opacity=".6">
                <use href="#puff" transform="translate(-60 86) scale(.9)" />
                <use href="#puff" transform="translate(658 63) scale(.43)" />
                <use href="#puff" transform="translate(1210 117) scale(1.3)" />
                <use href="#puff" transform="translate(712 276) scale(.6)" />
            </g>
            <g fill="#e1faff">
                <use href="#puff" transform="translate(-200 243) scale(2.4)" />
                <use href="#puff" transform="translate(391 339) scale(1.3)" />
                <use href="#puff" transform="translate(940 284) scale(2.1)" />
            </g>
            <path
                fill="#f5fbff"
                d="M0 308Q50 287 98 348Q166 304 235 391Q291 366 334 415Q418 378 490 427Q611 367 751 417Q810 359 904 393Q968 322 1073 376Q1147 304 1235 358Q1342 253 1440 310V500H0Z"
            />
        </svg>
    </div>
</template>
<style scoped>
.sky {
    position: absolute;
    inset: 0 0 auto;
    height: 490px;
    background: linear-gradient(176deg, #8ddbf9, #cbf5ff 75%);
    overflow: hidden;
    pointer-events: none;
}
svg {
    width: 100%;
    height: 100%;
}
</style>
