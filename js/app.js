$(function () {
    var sndAssetPath = "snd/";
    var sounds = [
        { src: "10-operation.mp3", id: "10-operation" },
        { src: "15-operation.mp3", id: "15-operation" }, 
        { src: "20-operation.mp3", id: "20-operation" },
        { src: "25-operation.mp3", id: "25-operation" },
        { src: "30-operation.mp3", id: "30-operation" }, 
        { src: "1.mp3", id: "1sec" },
        { src: "2.mp3", id: "2sec" },
        { src: "3.mp3", id: "3sec" }, 
        { src: "4.mp3", id: "4sec" }, 
        { src: "5.mp3", id: "5sec" }, 
        { src: "fault.mp3", id: "fault" }, 
        { src: "10-left.mp3", id: "10-left" }, 
        { src: "gameover.mp3", id: "gameover" }
    ];
    createjs.Sound.registerSounds(sounds, sndAssetPath);
    var totaltime = 600;
    var splittime = 300;
    var firsthalf = 15;
    var lasthalf = 10;
    if (sessionStorage.totaltime) {
        totaltime = sessionStorage.totaltime * 60;
        splittime = totaltime / 2;
        firsthalf = sessionStorage.firsthalf;
        lasthalf = sessionStorage.lasthalf;
        $("#timer").text((totaltime / 60) + ":00");
        $("#shotclock").text(firsthalf);
        $("#totaltimedropdown option").each(function () {
            $(this).removeAttr("selected");
            if ($(this).attr("value") == sessionStorage.totaltime) {
                $(this).attr("selected", "selected");
            }
        });
        $("#shotclocktimedropdown option").each(function () {
            $(this).removeAttr("selected");
            if ($(this).attr("value") == firsthalf) {
                $(this).attr("selected", "selected");
            }
        });
        $("#shotclocktimelasthalfdropdown option").each(function () {
            $(this).removeAttr("selected");
            if ($(this).attr("value") == lasthalf) {
                $(this).attr("selected", "selected");
            }
        });
    }
    var audioPlayded = false;
    var shotClockChanged = false;
    var shotClockPaused = false;
    var resumeShotClockWhenResumingGame = false;
    $(".startmatch").click(function () {
        $("#timer").countdown({
            until: +totaltime, compact: true,
            format: "MS", description: "", onExpiry: gameOver
        });

        $("#timer2").countdown({ 
            until: +splittime, compact: true,
            format: "S", description: "", onExpiry: shotClockChange
        });

        $("#shotclock").countdown({ 
            until: +firsthalf, compact: true,
            format: "S", description: "", onTick: highlightLast5, onExpiry: shotTimeEnd
        });

        $(".bgcontainer").addClass("matchstarted");
        $(".settings").hide();
        $(".startnewgame").show();
        $(".startmatch").hide();
        $(".stop").show();
        $(".pause").show();
        $(".pausegame").show();
        createjs.Sound.play(firsthalf + "-operation");
    });

    $(".stop").click(function () {
        shotClockPaused = true;
        $(".bgcontainer").removeClass("highlight");
        $("#shotclock").countdown("pause");
        if (shotClockChanged) {
            $("#shotclock").text(lasthalf);
        } else {
            $("#shotclock").text(firsthalf);
        }
        $(".pause").addClass("disabled").attr("disabled", "disabled");
        $(".start").show();
        $(".stop").hide();
        $(".shotclockcontainer").addClass("stopped");
        console.log('Shot clock on stop', { shotClockPaused }, $('#shotclock').data().countdown);
    });

    $(".start").click(function () {
        shotClockPaused = false;
        $("#shotclock").countdown("resume");
        if (shotClockChanged) {
            $("#shotclock").countdown("option", { until: +lasthalf });
        } else {
            $("#shotclock").countdown("option", { until: +firsthalf });
        }
        $(".pause").removeClass("disabled").removeAttr("disabled");
        $(".stop").show();
        $(".start").hide();
        createjs.Sound.stop();
        $(".shotclockcontainer").removeClass("stopped");
        console.log('Shot clock on start', { shotClockPaused }, $('#shotclock').data().countdown);
    });

    $(".pause").click(function () {
        shotClockPaused = true;
        $("#shotclock").countdown("pause");
        $(".stop").addClass("disabled").attr("disabled", "disabled");
        $(".start").addClass("disabled").attr("disabled", "disabled");
        $(".pausegame").addClass("disabled").attr("disabled", "disabled");
        $(".pause").hide();
        $(".resume").show();
        $(".shotclockcontainer").addClass("stopped");
    });

    $(".resume").click(function () {
        shotClockPaused = false;
        $("#shotclock").countdown("resume");
        $(".stop").removeClass("disabled").removeAttr("disabled");
        $(".start").removeClass("disabled").removeAttr("disabled");
        $(".pausegame").removeClass("disabled").removeAttr("disabled");
        $(".pause").show();
        $(".resume").hide();
        $(".shotclockcontainer").removeClass("stopped");
        createjs.Sound.stop();
    });

    $(".pausegame").click(function () {
        if(!shotClockPaused) {
            resumeShotClockWhenResumingGame = true;
            $("#shotclock").countdown("pause");
        } else {
            resumeShotClockWhenResumingGame = false;
            $(".start").addClass("disabled").attr("disabled", "disabled");
        }
        $("#timer").countdown("pause");
        $("#timer2").countdown("pause");
        $(".pausegame").hide();
        $(".resumegame").show();
        $(".pause").addClass("disabled").attr("disabled", "disabled");
        $(".stop").addClass("disabled").attr("disabled", "disabled");
        $(".shotclockcontainer").addClass("stopped");
        $(".timercontainer").addClass("stopped");
        console.log('Shot clock on pause', { shotClockPaused }, $('#shotclock').data().countdown);
    });

    $(".resumegame").click(function () {
        if(resumeShotClockWhenResumingGame) {
            shotClockPaused = false;
            $("#shotclock").countdown("resume");
        } else {
            $(".start").removeClass("disabled").removeAttr("disabled");
        }
        $("#timer").countdown("resume");
        $("#timer2").countdown("resume");
        $(".pausegame").show();
        $(".resumegame").hide();
        $(".pause").removeClass("disabled").removeAttr("disabled");
        $(".stop").removeClass("disabled").removeAttr("disabled");
        $(".shotclockcontainer").removeClass("stopped");
        $(".timercontainer").removeClass("stopped");
        createjs.Sound.stop();
        console.log('Shot clock on resume', { shotClockPaused }, $('#shotclock').data().countdown);
    });

    $(".newgame, .startnewgame").click(function () {
        location.reload();
    });

    $(".save").click(function () {
        sessionStorage.totaltime = $("#totaltimedropdown").val();
        sessionStorage.firsthalf = $("#shotclocktimedropdown").val();
        sessionStorage.lasthalf = $("#shotclocktimelasthalfdropdown").val();
        totaltime = sessionStorage.totaltime * 60;
        splittime = totaltime / 2;
        firsthalf = sessionStorage.firsthalf;
        lasthalf = sessionStorage.lasthalf;
        $("#timer").text((totaltime / 60) + ":00");
        $("#shotclock").text(firsthalf);
    });

    function highlightLast5(periods) {
        console.log('ticking', periods);
        if (!shotClockPaused) {
            if ($.countdown.periodsToSeconds(periods) === 5) {
                $(".bgcontainer").addClass("highlight");
                createjs.Sound.play("5sec");
            } else if ($.countdown.periodsToSeconds(periods) === 4) {
                createjs.Sound.play("4sec");
            } else if ($.countdown.periodsToSeconds(periods) === 3) {
                createjs.Sound.play("3sec");
            } else if ($.countdown.periodsToSeconds(periods) === 2) {
                createjs.Sound.play("2sec");
            } else if ($.countdown.periodsToSeconds(periods) === 1) {
                createjs.Sound.play("1sec");
            }
        }
    }

    function shotTimeEnd() {
        $(".bgcontainer").removeClass("highlight");
        if (shotClockChanged) {
            $("#shotclock").countdown("option", { until: +lasthalf });
        } else {
            $("#shotclock").countdown("option", { until: +firsthalf });
        }
        createjs.Sound.play("fault");
    }

    function shotClockChange() {
        if (!audioPlayded) {
            //MidTimePlaySnd(); 
            createjs.Sound.play(lasthalf + "-operation");
        }
        shotClockChanged = true;
        audioPlayded = true;
    }

    function gameOver() {
        audio.pause();
        $(".bgcontainer").removeClass("highlight");
        $(".bgcontainer").removeClass("matchstarted");
        $("#shotclock").countdown("pause");
        createjs.Sound.play("gameover");
        $(".start").hide();
        $(".stop").hide();
        $(".pause").hide();
        $(".pausegame").hide();
        $(".startmatch").hide();
        $(".newgame").show();
    }
});
