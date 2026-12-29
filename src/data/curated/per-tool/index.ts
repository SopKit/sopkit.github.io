import type { ManualToolContent } from "../../tool-manual-content";
import { content as t_add_days } from "./add-days";
import { content as t_angle_converter } from "./angle-converter";
import { content as t_ascii_table } from "./ascii-table";
import { content as t_aspect_ratio } from "./aspect-ratio";
import { content as t_audio_bpm_detector } from "./audio-bpm-detector";
import { content as t_audio_converter } from "./audio-converter";
import { content as t_audio_equalizer } from "./audio-equalizer";
import { content as t_audio_fade } from "./audio-fade";
import { content as t_audio_inspector } from "./audio-inspector";
import { content as t_audio_joiner } from "./audio-joiner";
import { content as t_audio_noise_gate } from "./audio-noise-gate";
import { content as t_audio_pitch } from "./audio-pitch";
import { content as t_audio_spectrogram } from "./audio-spectrogram";
import { content as t_audio_speed } from "./audio-speed";
import { content as t_audio_tempo } from "./audio-tempo";
import { content as t_audio_to_mp3 } from "./audio-to-mp3";
import { content as t_audio_trimmer } from "./audio-trimmer";
import { content as t_audio_volume } from "./audio-volume";
import { content as t_audio_waveform } from "./audio-waveform";
import { content as t_average_calculator } from "./average-calculator";
import { content as t_axios_generator } from "./axios-generator";
import { content as t_barcode_generator } from "./barcode-generator";
import { content as t_base32_encoder } from "./base32-encoder";
import { content as t_base64_tool } from "./base64-tool";
import { content as t_batch_crop } from "./batch-crop";
import { content as t_batch_images } from "./batch-images";
import { content as t_benchmark_comparison } from "./benchmark-comparison";
import { content as t_binaural_beats } from "./binaural-beats";
import { content as t_bmr_calculator } from "./bmr-calculator";
import { content as t_body_fat_calculator } from "./body-fat-calculator";
import { content as t_bold_text_generator } from "./bold-text-generator";
import { content as t_breadcrumb_schema_auditor } from "./breadcrumb-schema-auditor";
import { content as t_break_even_calculator } from "./break-even-calculator";
import { content as t_brick_calculator } from "./brick-calculator";
import { content as t_browser_mockup } from "./browser-mockup";
import { content as t_bubble_text } from "./bubble-text";
import { content as t_caesar_cipher } from "./caesar-cipher";
import { content as t_calorie_deficit_calculator } from "./calorie-deficit-calculator";
import { content as t_camel_case } from "./camel-case";
import { content as t_car_loan_calculator } from "./car-loan-calculator";
import { content as t_case_converter } from "./case-converter";
import { content as t_cgpa_calculator } from "./cgpa-calculator";
import { content as t_character_counter } from "./character-counter";
import { content as t_chmod_calculator } from "./chmod-calculator";
import { content as t_cidr_splitter } from "./cidr-splitter";
import { content as t_circular_image_crop } from "./circular-image-crop";
import { content as t_client_proposal_generator } from "./client-proposal-generator";
import { content as t_code_formatter } from "./code-formatter";
import { content as t_code_point_converter } from "./code-point-converter";
import { content as t_code_to_image } from "./code-to-image";
import { content as t_coin_flip } from "./coin-flip";
import { content as t_comma_separator } from "./comma-separator";
import { content as t_commission_calculator } from "./commission-calculator";
import { content as t_compress_image_to_20kb } from "./compress-image-to-20kb";
import { content as t_concrete_calculator } from "./concrete-calculator";
import { content as t_confidence_interval_calculator } from "./confidence-interval-calculator";
import { content as t_contact_sheet } from "./contact-sheet";
import { content as t_conventional_commit } from "./conventional-commit";
import { content as t_conversion_rate } from "./conversion-rate";
import { content as t_convert_srt_to_vtt } from "./convert-srt-to-vtt";
import { content as t_convert_vtt_to_srt } from "./convert-vtt-to-srt";
import { content as t_countdown_timer } from "./countdown-timer";
import { content as t_cover_letter_generator } from "./cover-letter-generator";
import { content as t_cpc_calculator } from "./cpc-calculator";
import { content as t_cpm_calculator } from "./cpm-calculator";
import { content as t_cps_test } from "./cps-test";
import { content as t_credit_note } from "./credit-note";
import { content as t_cron_next_run_calculator } from "./cron-next-run-calculator";
import { content as t_crontab_generator } from "./crontab-generator";
import { content as t_css_beautifier } from "./css-beautifier";
import { content as t_css_border_radius_generator } from "./css-border-radius-generator";
import { content as t_css_clip_path_generator } from "./css-clip-path-generator";
import { content as t_css_gradient_generator } from "./css-gradient-generator";
import { content as t_css_minifier } from "./css-minifier";
import { content as t_css_playground } from "./css-playground";
import { content as t_css_shadow_generator } from "./css-shadow-generator";
import { content as t_csv_analyzer } from "./csv-analyzer";
import { content as t_csv_append_by_header } from "./csv-append-by-header";
import { content as t_csv_chart } from "./csv-chart";
import { content as t_csv_cleaner } from "./csv-cleaner";
import { content as t_csv_column_redactor } from "./csv-column-redactor";
import { content as t_csv_compare_by_key } from "./csv-compare-by-key";
import { content as t_csv_dedupe_by_column } from "./csv-dedupe-by-column";
import { content as t_csv_delimiter_converter } from "./csv-delimiter-converter";
import { content as t_csv_formatter } from "./csv-formatter";
import { content as t_csv_join } from "./csv-join";
import { content as t_csv_merge_columns } from "./csv-merge-columns";
import { content as t_csv_missing } from "./csv-missing";
import { content as t_csv_pivot } from "./csv-pivot";
import { content as t_csv_sort_filter } from "./csv-sort-filter";
import { content as t_csv_split_by_value } from "./csv-split-by-value";
import { content as t_csv_split_column } from "./csv-split-column";
import { content as t_csv_to_geojson } from "./csv-to-geojson";
import { content as t_csv_to_html } from "./csv-to-html";
import { content as t_csv_to_ics } from "./csv-to-ics";
import { content as t_csv_to_json_converter } from "./csv-to-json-converter";
import { content as t_csv_to_jsonl } from "./csv-to-jsonl";
import { content as t_csv_to_markdown } from "./csv-to-markdown";
import { content as t_csv_to_sql } from "./csv-to-sql";
import { content as t_csv_to_tsv } from "./csv-to-tsv";
import { content as t_csv_to_vcard } from "./csv-to-vcard";
import { content as t_csv_to_xlsx } from "./csv-to-xlsx";
import { content as t_csv_to_xml } from "./csv-to-xml";
import { content as t_csv_to_yaml } from "./csv-to-yaml";
import { content as t_csv_transpose } from "./csv-transpose";
import { content as t_csv_unpivot } from "./csv-unpivot";
import { content as t_csv_validator } from "./csv-validator";
import { content as t_ctr_calculator } from "./ctr-calculator";
import { content as t_cuet_photo_resizer } from "./cuet-photo-resizer";
import { content as t_curl_converter } from "./curl-converter";
import { content as t_curl_generator } from "./curl-generator";
import { content as t_currency_converter } from "./currency-converter";
import { content as t_current_converter } from "./current-converter";
import { content as t_cursive_text_generator } from "./cursive-text-generator";
import { content as t_data_size_converter } from "./data-size-converter";
import { content as t_dead_pixel_test } from "./dead-pixel-test";
import { content as t_dice_roller } from "./dice-roller";
import { content as t_disclaimer_generator } from "./disclaimer-generator";
import { content as t_discount_calculator } from "./discount-calculator";
import { content as t_dns_records_checker } from "./dns-records-checker";
import { content as t_document_scanner } from "./document-scanner";
import { content as t_dpi_calculator } from "./dpi-calculator";
import { content as t_dtmf_generator } from "./dtmf-generator";
import { content as t_duplicate_word_finder } from "./duplicate-word-finder";
import { content as t_duration_calculator } from "./duration-calculator";
import { content as t_edge_detection } from "./edge-detection";
import { content as t_electricity_cost_calculator } from "./electricity-cost-calculator";
import { content as t_energy_converter } from "./energy-converter";
import { content as t_epf_calculator } from "./epf-calculator";
import { content as t_epub_to_pdf } from "./epub-to-pdf";
import { content as t_exif_reader } from "./exif-reader";
import { content as t_expense_report } from "./expense-report";
import { content as t_exponent_calculator } from "./exponent-calculator";
import { content as t_extract_audio } from "./extract-audio";
import { content as t_extract_hashtags } from "./extract-hashtags";
import { content as t_extract_mentions } from "./extract-mentions";
import { content as t_extract_numbers } from "./extract-numbers";
import { content as t_factorial_calculator } from "./factorial-calculator";
import { content as t_fancy_text_generator } from "./fancy-text-generator";
import { content as t_fancy_to_plain_text } from "./fancy-to-plain-text";
import { content as t_faq_schema_generator } from "./faq-schema-generator";
import { content as t_fd_calculator_india } from "./fd-calculator-india";
import { content as t_fetch_generator } from "./fetch-generator";
import { content as t_film_grain } from "./film-grain";
import { content as t_final_grade_calculator } from "./final-grade-calculator";
import { content as t_find_replace } from "./find-replace";
import { content as t_folder_inspector } from "./folder-inspector";
import { content as t_food_cost_calculator } from "./food-cost-calculator";
import { content as t_form_image_size_checker } from "./form-image-size-checker";
import { content as t_fraction_calculator } from "./fraction-calculator";
import { content as t_frequency_converter } from "./frequency-converter";
import { content as t_frequency_sweep } from "./frequency-sweep";
import { content as t_fuel_economy_converter } from "./fuel-economy-converter";
import { content as t_gamepad_tester } from "./gamepad-tester";
import { content as t_gamma_correction } from "./gamma-correction";
import { content as t_gcd_lcm } from "./gcd-lcm";
import { content as t_geojson_bounds } from "./geojson-bounds";
import { content as t_geojson_precision } from "./geojson-precision";
import { content as t_geojson_to_csv } from "./geojson-to-csv";
import { content as t_geojson_to_wkt } from "./geojson-to-wkt";
import { content as t_geojson_validator } from "./geojson-validator";
import { content as t_git_branch_name } from "./git-branch-name";
import { content as t_git_commands } from "./git-commands";
import { content as t_github_url_parser } from "./github-url-parser";
import { content as t_gitignore_generator } from "./gitignore-generator";
import { content as t_google_business_profile_description_generator } from "./google-business-profile-description-generator";
import { content as t_gpa_to_4_scale_converter } from "./gpa-to-4-scale-converter";
import { content as t_gpx_to_geojson } from "./gpx-to-geojson";
import { content as t_grade_calculator } from "./grade-calculator";
import { content as t_gratuity_calculator } from "./gratuity-calculator";
import { content as t_green_screen_remover } from "./green-screen-remover";
import { content as t_guitar_tuner } from "./guitar-tuner";
import { content as t_hash_generator } from "./hash-generator";
import { content as t_hashtag_generator } from "./hashtag-generator";
import { content as t_heading_hierarchy } from "./heading-hierarchy";
import { content as t_heic_to_pdf } from "./heic-to-pdf";
import { content as t_hex_viewer } from "./hex-viewer";
import { content as t_hindi_typing_test } from "./hindi-typing-test";
import { content as t_hindi_typing_tool } from "./hindi-typing-tool";
import { content as t_home_loan_eligibility_calculator } from "./home-loan-eligibility-calculator";
import { content as t_htaccess_redirect_generator } from "./htaccess-redirect-generator";
import { content as t_html_beautifier } from "./html-beautifier";
import { content as t_html_decoder } from "./html-decoder";
import { content as t_html_encoder } from "./html-encoder";
import { content as t_html_playground } from "./html-playground";
import { content as t_html_to_markdown } from "./html-to-markdown";
import { content as t_html_to_pdf } from "./html-to-pdf";
import { content as t_html_to_xml_entities } from "./html-to-xml-entities";
import { content as t_http_headers_reference } from "./http-headers-reference";
import { content as t_http_status } from "./http-status";
import { content as t_httpie_generator } from "./httpie-generator";
import { content as t_hue_shift } from "./hue-shift";
import { content as t_iban_validator } from "./iban-validator";
import { content as t_ibps_photo_resizer } from "./ibps-photo-resizer";
import { content as t_ico_to_png_converter } from "./ico-to-png-converter";
import { content as t_ics_to_csv } from "./ics-to-csv";
import { content as t_ideal_body_weight_calculator } from "./ideal-body-weight-calculator";
import { content as t_image_auto_trim } from "./image-auto-trim";
import { content as t_image_border } from "./image-border";
import { content as t_image_color_blindness } from "./image-color-blindness";
import { content as t_image_color_picker_pro } from "./image-color-picker-pro";
import { content as t_image_dpi_converter } from "./image-dpi-converter";
import { content as t_image_to_pdf } from "./image-to-pdf";
import { content as t_inflation_calculator } from "./inflation-calculator";
import { content as t_internet_speed_test } from "./internet-speed-test";
import { content as t_internship_message_generator } from "./internship-message-generator";
import { content as t_invoice_generator_india } from "./invoice-generator-india";
import { content as t_invoice_hours } from "./invoice-hours";
import { content as t_ip_address_lookup } from "./ip-address-lookup";
import { content as t_ip_converter } from "./ip-converter";
import { content as t_ip_range_to_cidr } from "./ip-range-to-cidr";
import { content as t_ip_subnet_calculator } from "./ip-subnet-calculator";
import { content as t_ipv6_calculator } from "./ipv6-calculator";
import { content as t_iso_8601_formatter } from "./iso-8601-formatter";
import { content as t_italic_text_generator } from "./italic-text-generator";
import { content as t_javascript_beautifier } from "./javascript-beautifier";
import { content as t_javascript_deobfuscator } from "./javascript-deobfuscator";
import { content as t_javascript_minifier } from "./javascript-minifier";
import { content as t_javascript_obfuscator } from "./javascript-obfuscator";
import { content as t_javascript_playground } from "./javascript-playground";
import { content as t_jee_photo_resizer } from "./jee-photo-resizer";
import { content as t_jpg_to_pdf_exam_forms } from "./jpg-to-pdf-exam-forms";
import { content as t_json_canonicalize } from "./json-canonicalize";
import { content as t_json_code_generator } from "./json-code-generator";
import { content as t_json_diff_checker } from "./json-diff-checker";
import { content as t_json_escape } from "./json-escape";
import { content as t_json_flatten } from "./json-flatten";
import { content as t_json_merge_patch } from "./json-merge-patch";
import { content as t_json_minify } from "./json-minify";
import { content as t_json_patch } from "./json-patch";
import { content as t_json_path_extractor } from "./json-path-extractor";
import { content as t_json_pointer } from "./json-pointer";
import { content as t_json_redactor } from "./json-redactor";
import { content as t_json_repair } from "./json-repair";
import { content as t_json_schema_validator } from "./json-schema-validator";
import { content as t_json_sort_keys } from "./json-sort-keys";
import { content as t_json_stats } from "./json-stats";
import { content as t_json_structural_diff } from "./json-structural-diff";
import { content as t_json_to_json_schema } from "./json-to-json-schema";
import { content as t_json_to_jsonl } from "./json-to-jsonl";
import { content as t_json_to_markdown_table } from "./json-to-markdown-table";
import { content as t_json_to_sql } from "./json-to-sql";
import { content as t_json_to_toml } from "./json-to-toml";
import { content as t_json_to_typescript } from "./json-to-typescript";
import { content as t_json_unescape } from "./json-unescape";
import { content as t_json_unflatten } from "./json-unflatten";
import { content as t_json5_to_json } from "./json5-to-json";
import { content as t_jsonc_to_json } from "./jsonc-to-json";
import { content as t_jsonl_to_csv } from "./jsonl-to-csv";
import { content as t_jsonl_to_json } from "./jsonl-to-json";
import { content as t_jwt_decoder } from "./jwt-decoder";
import { content as t_jwt_generator } from "./jwt-generator";
import { content as t_kebab_case } from "./kebab-case";
import { content as t_keyboard_tester } from "./keyboard-tester";
import { content as t_keyword_density_checker } from "./keyword-density-checker";
import { content as t_kml_to_geojson } from "./kml-to-geojson";
import { content as t_kruti_dev_to_unicode } from "./kruti-dev-to-unicode";
import { content as t_length_converter } from "./length-converter";
import { content as t_line_counter } from "./line-counter";
import { content as t_line_numbers } from "./line-numbers";
import { content as t_line_sorter } from "./line-sorter";
import { content as t_linkedin_headline_generator } from "./linkedin-headline-generator";
import { content as t_llms_txt_generator } from "./llms-txt-generator";
import { content as t_logarithm_calculator } from "./logarithm-calculator";
import { content as t_lorem_ipsum_generator } from "./lorem-ipsum-generator";
import { content as t_lumpsum_calculator } from "./lumpsum-calculator";
import { content as t_mac_address_parser } from "./mac-address-parser";
import { content as t_macro_calculator } from "./macro-calculator";
import { content as t_markdown_diff } from "./markdown-diff";
import { content as t_markdown_formatter } from "./markdown-formatter";
import { content as t_markdown_link_extractor } from "./markdown-link-extractor";
import { content as t_markdown_to_pdf } from "./markdown-to-pdf";
import { content as t_markdown_to_text } from "./markdown-to-text";
import { content as t_markdown_toc } from "./markdown-toc";
import { content as t_markup_calculator } from "./markup-calculator";
import { content as t_meeting_cost_calculator } from "./meeting-cost-calculator";
import { content as t_meta_tag_checker } from "./meta-tag-checker";
import { content as t_meta_tag_generator } from "./meta-tag-generator";
import { content as t_metronome } from "./metronome";
import { content as t_mic_test } from "./mic-test";
import { content as t_mime_lookup } from "./mime-lookup";
import { content as t_mock_data_generator } from "./mock-data-generator";
import { content as t_modulo_calculator } from "./modulo-calculator";
import { content as t_morse_code } from "./morse-code";
import { content as t_mortgage_calculator } from "./mortgage-calculator";
import { content as t_mouse_test } from "./mouse-test";
import { content as t_mute_video } from "./mute-video";
import { content as t_nanoid_generator } from "./nanoid-generator";
import { content as t_nato_phonetic_alphabet } from "./nato-phonetic-alphabet";
import { content as t_neet_photo_resizer } from "./neet-photo-resizer";
import { content as t_noise_generator } from "./noise-generator";
import { content as t_noise_texture_generator } from "./noise-texture-generator";
import { content as t_normalize_audio } from "./normalize-audio";
import { content as t_number_base_converter } from "./number-base-converter";
import { content as t_number_to_words_converter } from "./number-to-words-converter";
import { content as t_online_markdown_editor } from "./online-markdown-editor";
import { content as t_online_notepad } from "./online-notepad";
import { content as t_open_graph_generator } from "./open-graph-generator";
import { content as t_pace_calculator } from "./pace-calculator";
import { content as t_pace_converter } from "./pace-converter";
import { content as t_packing_slip } from "./packing-slip";
import { content as t_paint_calculator } from "./paint-calculator";
import { content as t_pan_card_photo_resizer } from "./pan-card-photo-resizer";
import { content as t_parts_per_converter } from "./parts-per-converter";
import { content as t_passport_photo_maker } from "./passport-photo-maker";
import { content as t_payment_reminder_generator } from "./payment-reminder-generator";
import { content as t_paypal_fee_calculator } from "./paypal-fee-calculator";
import { content as t_pdf_add_date } from "./pdf-add-date";
import { content as t_pdf_bates } from "./pdf-bates";
import { content as t_pdf_booklet } from "./pdf-booklet";
import { content as t_pdf_change_password } from "./pdf-change-password";
import { content as t_pdf_color_adjust } from "./pdf-color-adjust";
import { content as t_pdf_compare } from "./pdf-compare";
import { content as t_pdf_compressor } from "./pdf-compressor";
import { content as t_pdf_compressor_under_200kb } from "./pdf-compressor-under-200kb";
import { content as t_pdf_crop } from "./pdf-crop";
import { content as t_pdf_extract } from "./pdf-extract";
import { content as t_pdf_extract_odd_even } from "./pdf-extract-odd-even";
import { content as t_pdf_flatten } from "./pdf-flatten";
import { content as t_pdf_form_filler } from "./pdf-form-filler";
import { content as t_pdf_grayscale } from "./pdf-grayscale";
import { content as t_pdf_header_footer } from "./pdf-header-footer";
import { content as t_pdf_images } from "./pdf-images";
import { content as t_pdf_interleave } from "./pdf-interleave";
import { content as t_pdf_linearize } from "./pdf-linearize";
import { content as t_pdf_merger } from "./pdf-merger";
import { content as t_pdf_metadata_editor } from "./pdf-metadata-editor";
import { content as t_pdf_n_up } from "./pdf-n-up";
import { content as t_pdf_ocr_searchable } from "./pdf-ocr-searchable";
import { content as t_pdf_organizer } from "./pdf-organizer";
import { content as t_pdf_page_dimensions } from "./pdf-page-dimensions";
import { content as t_pdf_page_numbers } from "./pdf-page-numbers";
import { content as t_pdf_presentation } from "./pdf-presentation";
import { content as t_pdf_protect } from "./pdf-protect";
import { content as t_pdf_redact } from "./pdf-redact";
import { content as t_pdf_restrict } from "./pdf-restrict";
import { content as t_pdf_reverse } from "./pdf-reverse";
import { content as t_pdf_rotation } from "./pdf-rotation";
import { content as t_pdf_sign } from "./pdf-sign";
import { content as t_pdf_splitter } from "./pdf-splitter";
import { content as t_pdf_to_jpg_converter } from "./pdf-to-jpg-converter";
import { content as t_pdf_to_text } from "./pdf-to-text";
import { content as t_pdf_to_word } from "./pdf-to-word";
import { content as t_pdf_unlocker } from "./pdf-unlocker";
import { content as t_pdf_viewer } from "./pdf-viewer";
import { content as t_pdf_watermark } from "./pdf-watermark";
import { content as t_percentage_change } from "./percentage-change";
import { content as t_percentile_calculator } from "./percentile-calculator";
import { content as t_phone_number_parser } from "./phone-number-parser";
import { content as t_photo_compressor_under_50kb } from "./photo-compressor-under-50kb";
import { content as t_photo_name_date_editor } from "./photo-name-date-editor";
import { content as t_pressure_converter } from "./pressure-converter";
import { content as t_prime_checker } from "./prime-checker";
import { content as t_privacy_policy_generator } from "./privacy-policy-generator";
import { content as t_probability_calculator } from "./probability-calculator";
import { content as t_profit_margin_calculator } from "./profit-margin-calculator";
import { content as t_proforma_invoice } from "./proforma-invoice";
import { content as t_property_roi_calculator } from "./property-roi-calculator";
import { content as t_protein_intake_calculator } from "./protein-intake-calculator";
import { content as t_purchase_order } from "./purchase-order";
import { content as t_px_to_rem } from "./px-to-rem";
import { content as t_qr_code_reader } from "./qr-code-reader";
import { content as t_quadratic_solver } from "./quadratic-solver";
import { content as t_query_string_builder } from "./query-string-builder";
import { content as t_query_string_parser } from "./query-string-parser";
import { content as t_quotation_generator } from "./quotation-generator";
import { content as t_random_color } from "./random-color";
import { content as t_random_name_generator } from "./random-name-generator";
import { content as t_random_number } from "./random-number";
import { content as t_random_team_maker } from "./random-team-maker";
import { content as t_random_word_generator } from "./random-word-generator";
import { content as t_rd_calculator } from "./rd-calculator";
import { content as t_reaction_time_test } from "./reaction-time-test";
import { content as t_readability_score } from "./readability-score";
import { content as t_receipt_generator } from "./receipt-generator";
import { content as t_refresh_rate_test } from "./refresh-rate-test";
import { content as t_refund_policy_generator } from "./refund-policy-generator";
import { content as t_regex_escape } from "./regex-escape";
import { content as t_regex_library } from "./regex-library";
import { content as t_regex_splitter } from "./regex-splitter";
import { content as t_regex_tester } from "./regex-tester";
import { content as t_relative_time } from "./relative-time";
import { content as t_remove_duplicate_lines } from "./remove-duplicate-lines";
import { content as t_remove_empty_lines } from "./remove-empty-lines";
import { content as t_remove_extra_spaces } from "./remove-extra-spaces";
import { content as t_remove_line_breaks } from "./remove-line-breaks";
import { content as t_remove_pages_from_pdf } from "./remove-pages-from-pdf";
import { content as t_remove_silence } from "./remove-silence";
import { content as t_rent_affordability_calculator } from "./rent-affordability-calculator";
import { content as t_repeated_phrase_finder } from "./repeated-phrase-finder";
import { content as t_required_marks_calculator } from "./required-marks-calculator";
import { content as t_resignation_letter_generator } from "./resignation-letter-generator";
import { content as t_resize_image_in_cm } from "./resize-image-in-cm";
import { content as t_resolution_calculator } from "./resolution-calculator";
import { content as t_resource_hints_generator } from "./resource-hints-generator";
import { content as t_responsive_font_calculator } from "./responsive-font-calculator";
import { content as t_resume_ats_score_checker } from "./resume-ats-score-checker";
import { content as t_revenue_calculator } from "./revenue-calculator";
import { content as t_reverse_audio } from "./reverse-audio";
import { content as t_reverse_lines } from "./reverse-lines";
import { content as t_review_reply_generator } from "./review-reply-generator";
import { content as t_roas_calculator } from "./roas-calculator";
import { content as t_roman_numerals_converter } from "./roman-numerals-converter";
import { content as t_rot13 } from "./rot13";
import { content as t_rrb_group_d_photo_resizer } from "./rrb-group-d-photo-resizer";
import { content as t_rule_of_72 } from "./rule-of-72";
import { content as t_salary_calculator_india } from "./salary-calculator-india";
import { content as t_savings_goal_calculator } from "./savings-goal-calculator";
import { content as t_scientific_calculator } from "./scientific-calculator";
import { content as t_screen_recorder } from "./screen-recorder";
import { content as t_semver_calculator } from "./semver-calculator";
import { content as t_semver_parser } from "./semver-parser";
import { content as t_sentence_case } from "./sentence-case";
import { content as t_sentence_counter } from "./sentence-counter";
import { content as t_seo_title_meta_description_generator } from "./seo-title-meta-description-generator";
import { content as t_sequence_diagram_generator } from "./sequence-diagram-generator";
import { content as t_serp_snippet_preview } from "./serp-snippet-preview";
import { content as t_sgpa_calculator } from "./sgpa-calculator";
import { content as t_shuffle_lines } from "./shuffle-lines";
import { content as t_signature_generator } from "./signature-generator";
import { content as t_simple_interest } from "./simple-interest";
import { content as t_slug_generator } from "./slug-generator";
import { content as t_slug_to_text_converter } from "./slug-to-text-converter";
import { content as t_small_caps_text } from "./small-caps-text";
import { content as t_smart_quotes } from "./smart-quotes";
import { content as t_snake_case } from "./snake-case";
import { content as t_social_meta_validator } from "./social-meta-validator";
import { content as t_speaker_test } from "./speaker-test";
import { content as t_sql_in_clause } from "./sql-in-clause";
import { content as t_sql_minifier } from "./sql-minifier";
import { content as t_ssc_photo_resizer } from "./ssc-photo-resizer";
import { content as t_standard_deviation } from "./standard-deviation";
import { content as t_statistics_calculator } from "./statistics-calculator";
import { content as t_stereo_to_mono } from "./stereo-to-mono";
import { content as t_strikethrough_text } from "./strikethrough-text";
import { content as t_string_length_calculator } from "./string-length-calculator";
import { content as t_strip_html_tags } from "./strip-html-tags";
import { content as t_subtitle_fps_retime } from "./subtitle-fps-retime";
import { content as t_subtitle_time_shifter } from "./subtitle-time-shifter";
import { content as t_subtitle_to_text } from "./subtitle-to-text";
import { content as t_svg_optimizer } from "./svg-optimizer";
import { content as t_swp_calculator } from "./swp-calculator";
import { content as t_tdee_calculator } from "./tdee-calculator";
import { content as t_teleprompter } from "./teleprompter";
import { content as t_terms_and_conditions_generator } from "./terms-and-conditions-generator";
import { content as t_text_analyzer } from "./text-analyzer";
import { content as t_text_cleaner } from "./text-cleaner";
import { content as t_text_compare } from "./text-compare";
import { content as t_text_repeater } from "./text-repeater";
import { content as t_text_reverser } from "./text-reverser";
import { content as t_text_to_binary_converter } from "./text-to-binary-converter";
import { content as t_text_to_handwriting } from "./text-to-handwriting";
import { content as t_text_to_tags_converter } from "./text-to-tags-converter";
import { content as t_tile_calculator } from "./tile-calculator";
import { content as t_time_calculator } from "./time-calculator";
import { content as t_timestamp_converter } from "./timestamp-converter";
import { content as t_tip_calculator } from "./tip-calculator";
import { content as t_title_case } from "./title-case";
import { content as t_toml_formatter } from "./toml-formatter";
import { content as t_toml_to_json } from "./toml-to-json";
import { content as t_toml_validator } from "./toml-validator";
import { content as t_tone_generator } from "./tone-generator";
import { content as t_tsv_to_csv } from "./tsv-to-csv";
import { content as t_tsv_to_json_converter } from "./tsv-to-json-converter";
import { content as t_twitter_card_generator } from "./twitter-card-generator";
import { content as t_type_scale } from "./type-scale";
import { content as t_ulid_generator } from "./ulid-generator";
import { content as t_unicode_converter } from "./unicode-converter";
import { content as t_unicode_inspector } from "./unicode-inspector";
import { content as t_unicode_to_kruti_dev } from "./unicode-to-kruti-dev";
import { content as t_unit_price } from "./unit-price";
import { content as t_upsc_photo_resizer } from "./upsc-photo-resizer";
import { content as t_upside_down_text } from "./upside-down-text";
import { content as t_url_cleaner } from "./url-cleaner";
import { content as t_url_normalizer } from "./url-normalizer";
import { content as t_user_agent_parser } from "./user-agent-parser";
import { content as t_vat_calculator } from "./vat-calculator";
import { content as t_vcard_merge } from "./vcard-merge";
import { content as t_vcard_split } from "./vcard-split";
import { content as t_vcard_to_csv } from "./vcard-to-csv";
import { content as t_video_burn_subtitles } from "./video-burn-subtitles";
import { content as t_video_compress } from "./video-compress";
import { content as t_video_converter } from "./video-converter";
import { content as t_video_crop } from "./video-crop";
import { content as t_video_editor } from "./video-editor";
import { content as t_video_frames } from "./video-frames";
import { content as t_video_inspector } from "./video-inspector";
import { content as t_video_joiner } from "./video-joiner";
import { content as t_video_replace_audio } from "./video-replace-audio";
import { content as t_video_resize } from "./video-resize";
import { content as t_video_rotate } from "./video-rotate";
import { content as t_video_speed } from "./video-speed";
import { content as t_video_thumbnails } from "./video-thumbnails";
import { content as t_video_to_gif } from "./video-to-gif";
import { content as t_video_trim } from "./video-trim";
import { content as t_viewport_calculator } from "./viewport-calculator";
import { content as t_voice_recorder } from "./voice-recorder";
import { content as t_webcam_recorder } from "./webcam-recorder";
import { content as t_webcam_test } from "./webcam-test";
import { content as t_whitespace_visualizer } from "./whitespace-visualizer";
import { content as t_wkt_to_geojson } from "./wkt-to-geojson";
import { content as t_word_counter } from "./word-counter";
import { content as t_word_frequency_counter } from "./word-frequency-counter";
import { content as t_word_to_number_converter } from "./word-to-number-converter";
import { content as t_word_to_pdf } from "./word-to-pdf";
import { content as t_xlsx_split_sheets } from "./xlsx-split-sheets";
import { content as t_xlsx_to_csv } from "./xlsx-to-csv";
import { content as t_xlsx_to_pdf } from "./xlsx-to-pdf";
import { content as t_xml_formatter } from "./xml-formatter";
import { content as t_xml_to_json_converter } from "./xml-to-json-converter";
import { content as t_xml_validator } from "./xml-validator";
import { content as t_xpath_tester } from "./xpath-tester";
import { content as t_yaml_formatter } from "./yaml-formatter";
import { content as t_yaml_to_csv } from "./yaml-to-csv";

// One file per tool: hand-written page content keyed by registry tool id.
export const PER_TOOL_CONTENT: Record<string, ManualToolContent> = {
	"add-days": t_add_days,
	"angle-converter": t_angle_converter,
	"ascii-table": t_ascii_table,
	"aspect-ratio": t_aspect_ratio,
	"audio-bpm-detector": t_audio_bpm_detector,
	"audio-converter": t_audio_converter,
	"audio-equalizer": t_audio_equalizer,
	"audio-fade": t_audio_fade,
	"audio-inspector": t_audio_inspector,
	"audio-joiner": t_audio_joiner,
	"audio-noise-gate": t_audio_noise_gate,
	"audio-pitch": t_audio_pitch,
	"audio-spectrogram": t_audio_spectrogram,
	"audio-speed": t_audio_speed,
	"audio-tempo": t_audio_tempo,
	"audio-to-mp3": t_audio_to_mp3,
	"audio-trimmer": t_audio_trimmer,
	"audio-volume": t_audio_volume,
	"audio-waveform": t_audio_waveform,
	"average-calculator": t_average_calculator,
	"axios-generator": t_axios_generator,
	"barcode-generator": t_barcode_generator,
	"base32-encoder": t_base32_encoder,
	"base64-tool": t_base64_tool,
	"batch-crop": t_batch_crop,
	"batch-images": t_batch_images,
	"benchmark-comparison": t_benchmark_comparison,
	"binaural-beats": t_binaural_beats,
	"bmr-calculator": t_bmr_calculator,
	"body-fat-calculator": t_body_fat_calculator,
	"bold-text-generator": t_bold_text_generator,
	"breadcrumb-schema-auditor": t_breadcrumb_schema_auditor,
	"break-even-calculator": t_break_even_calculator,
	"brick-calculator": t_brick_calculator,
	"browser-mockup": t_browser_mockup,
	"bubble-text": t_bubble_text,
	"caesar-cipher": t_caesar_cipher,
	"calorie-deficit-calculator": t_calorie_deficit_calculator,
	"camel-case": t_camel_case,
	"car-loan-calculator": t_car_loan_calculator,
	"case-converter": t_case_converter,
	"cgpa-calculator": t_cgpa_calculator,
	"character-counter": t_character_counter,
	"chmod-calculator": t_chmod_calculator,
	"cidr-splitter": t_cidr_splitter,
	"circular-image-crop": t_circular_image_crop,
	"client-proposal-generator": t_client_proposal_generator,
	"code-formatter": t_code_formatter,
	"code-point-converter": t_code_point_converter,
	"code-to-image": t_code_to_image,
	"coin-flip": t_coin_flip,
	"comma-separator": t_comma_separator,
	"commission-calculator": t_commission_calculator,
	"compress-image-to-20kb": t_compress_image_to_20kb,
	"concrete-calculator": t_concrete_calculator,
	"confidence-interval-calculator": t_confidence_interval_calculator,
	"contact-sheet": t_contact_sheet,
	"conventional-commit": t_conventional_commit,
	"conversion-rate": t_conversion_rate,
	"convert-srt-to-vtt": t_convert_srt_to_vtt,
	"convert-vtt-to-srt": t_convert_vtt_to_srt,
	"countdown-timer": t_countdown_timer,
	"cover-letter-generator": t_cover_letter_generator,
	"cpc-calculator": t_cpc_calculator,
	"cpm-calculator": t_cpm_calculator,
	"cps-test": t_cps_test,
	"credit-note": t_credit_note,
	"cron-next-run-calculator": t_cron_next_run_calculator,
	"crontab-generator": t_crontab_generator,
	"css-beautifier": t_css_beautifier,
	"css-border-radius-generator": t_css_border_radius_generator,
	"css-clip-path-generator": t_css_clip_path_generator,
	"css-gradient-generator": t_css_gradient_generator,
	"css-minifier": t_css_minifier,
	"css-playground": t_css_playground,
	"css-shadow-generator": t_css_shadow_generator,
	"csv-analyzer": t_csv_analyzer,
	"csv-append-by-header": t_csv_append_by_header,
	"csv-chart": t_csv_chart,
	"csv-cleaner": t_csv_cleaner,
	"csv-column-redactor": t_csv_column_redactor,
	"csv-compare-by-key": t_csv_compare_by_key,
	"csv-dedupe-by-column": t_csv_dedupe_by_column,
	"csv-delimiter-converter": t_csv_delimiter_converter,
	"csv-formatter": t_csv_formatter,
	"csv-join": t_csv_join,
	"csv-merge-columns": t_csv_merge_columns,
	"csv-missing": t_csv_missing,
	"csv-pivot": t_csv_pivot,
	"csv-sort-filter": t_csv_sort_filter,
	"csv-split-by-value": t_csv_split_by_value,
	"csv-split-column": t_csv_split_column,
	"csv-to-geojson": t_csv_to_geojson,
	"csv-to-html": t_csv_to_html,
	"csv-to-ics": t_csv_to_ics,
	"csv-to-json-converter": t_csv_to_json_converter,
	"csv-to-jsonl": t_csv_to_jsonl,
	"csv-to-markdown": t_csv_to_markdown,
	"csv-to-sql": t_csv_to_sql,
	"csv-to-tsv": t_csv_to_tsv,
	"csv-to-vcard": t_csv_to_vcard,
	"csv-to-xlsx": t_csv_to_xlsx,
	"csv-to-xml": t_csv_to_xml,
	"csv-to-yaml": t_csv_to_yaml,
	"csv-transpose": t_csv_transpose,
	"csv-unpivot": t_csv_unpivot,
	"csv-validator": t_csv_validator,
	"ctr-calculator": t_ctr_calculator,
	"cuet-photo-resizer": t_cuet_photo_resizer,
	"curl-converter": t_curl_converter,
	"curl-generator": t_curl_generator,
	"currency-converter": t_currency_converter,
	"current-converter": t_current_converter,
	"cursive-text-generator": t_cursive_text_generator,
	"data-size-converter": t_data_size_converter,
	"dead-pixel-test": t_dead_pixel_test,
	"dice-roller": t_dice_roller,
	"disclaimer-generator": t_disclaimer_generator,
	"discount-calculator": t_discount_calculator,
	"dns-records-checker": t_dns_records_checker,
	"document-scanner": t_document_scanner,
	"dpi-calculator": t_dpi_calculator,
	"dtmf-generator": t_dtmf_generator,
	"duplicate-word-finder": t_duplicate_word_finder,
	"duration-calculator": t_duration_calculator,
	"edge-detection": t_edge_detection,
	"electricity-cost-calculator": t_electricity_cost_calculator,
	"energy-converter": t_energy_converter,
	"epf-calculator": t_epf_calculator,
	"epub-to-pdf": t_epub_to_pdf,
	"exif-reader": t_exif_reader,
	"expense-report": t_expense_report,
	"exponent-calculator": t_exponent_calculator,
	"extract-audio": t_extract_audio,
	"extract-hashtags": t_extract_hashtags,
	"extract-mentions": t_extract_mentions,
	"extract-numbers": t_extract_numbers,
	"factorial-calculator": t_factorial_calculator,
	"fancy-text-generator": t_fancy_text_generator,
	"fancy-to-plain-text": t_fancy_to_plain_text,
	"faq-schema-generator": t_faq_schema_generator,
	"fd-calculator-india": t_fd_calculator_india,
	"fetch-generator": t_fetch_generator,
	"film-grain": t_film_grain,
	"final-grade-calculator": t_final_grade_calculator,
	"find-replace": t_find_replace,
	"folder-inspector": t_folder_inspector,
	"food-cost-calculator": t_food_cost_calculator,
	"form-image-size-checker": t_form_image_size_checker,
	"fraction-calculator": t_fraction_calculator,
	"frequency-converter": t_frequency_converter,
	"frequency-sweep": t_frequency_sweep,
	"fuel-economy-converter": t_fuel_economy_converter,
	"gamepad-tester": t_gamepad_tester,
	"gamma-correction": t_gamma_correction,
	"gcd-lcm": t_gcd_lcm,
	"geojson-bounds": t_geojson_bounds,
	"geojson-precision": t_geojson_precision,
	"geojson-to-csv": t_geojson_to_csv,
	"geojson-to-wkt": t_geojson_to_wkt,
	"geojson-validator": t_geojson_validator,
	"git-branch-name": t_git_branch_name,
	"git-commands": t_git_commands,
	"github-url-parser": t_github_url_parser,
	"gitignore-generator": t_gitignore_generator,
	"google-business-profile-description-generator": t_google_business_profile_description_generator,
	"gpa-to-4-scale-converter": t_gpa_to_4_scale_converter,
	"gpx-to-geojson": t_gpx_to_geojson,
	"grade-calculator": t_grade_calculator,
	"gratuity-calculator": t_gratuity_calculator,
	"green-screen-remover": t_green_screen_remover,
	"guitar-tuner": t_guitar_tuner,
	"hash-generator": t_hash_generator,
	"hashtag-generator": t_hashtag_generator,
	"heading-hierarchy": t_heading_hierarchy,
	"heic-to-pdf": t_heic_to_pdf,
	"hex-viewer": t_hex_viewer,
	"hindi-typing-test": t_hindi_typing_test,
	"hindi-typing-tool": t_hindi_typing_tool,
	"home-loan-eligibility-calculator": t_home_loan_eligibility_calculator,
	"htaccess-redirect-generator": t_htaccess_redirect_generator,
	"html-beautifier": t_html_beautifier,
	"html-decoder": t_html_decoder,
	"html-encoder": t_html_encoder,
	"html-playground": t_html_playground,
	"html-to-markdown": t_html_to_markdown,
	"html-to-pdf": t_html_to_pdf,
	"html-to-xml-entities": t_html_to_xml_entities,
	"http-headers-reference": t_http_headers_reference,
	"http-status": t_http_status,
	"httpie-generator": t_httpie_generator,
	"hue-shift": t_hue_shift,
	"iban-validator": t_iban_validator,
	"ibps-photo-resizer": t_ibps_photo_resizer,
	"ico-to-png-converter": t_ico_to_png_converter,
	"ics-to-csv": t_ics_to_csv,
	"ideal-body-weight-calculator": t_ideal_body_weight_calculator,
	"image-auto-trim": t_image_auto_trim,
	"image-border": t_image_border,
	"image-color-blindness": t_image_color_blindness,
	"image-color-picker-pro": t_image_color_picker_pro,
	"image-dpi-converter": t_image_dpi_converter,
	"image-to-pdf": t_image_to_pdf,
	"inflation-calculator": t_inflation_calculator,
	"internet-speed-test": t_internet_speed_test,
	"internship-message-generator": t_internship_message_generator,
	"invoice-generator-india": t_invoice_generator_india,
	"invoice-hours": t_invoice_hours,
	"ip-address-lookup": t_ip_address_lookup,
	"ip-converter": t_ip_converter,
	"ip-range-to-cidr": t_ip_range_to_cidr,
	"ip-subnet-calculator": t_ip_subnet_calculator,
	"ipv6-calculator": t_ipv6_calculator,
	"iso-8601-formatter": t_iso_8601_formatter,
	"italic-text-generator": t_italic_text_generator,
	"javascript-beautifier": t_javascript_beautifier,
	"javascript-deobfuscator": t_javascript_deobfuscator,
	"javascript-minifier": t_javascript_minifier,
	"javascript-obfuscator": t_javascript_obfuscator,
	"javascript-playground": t_javascript_playground,
	"jee-photo-resizer": t_jee_photo_resizer,
	"jpg-to-pdf-exam-forms": t_jpg_to_pdf_exam_forms,
	"json-canonicalize": t_json_canonicalize,
	"json-code-generator": t_json_code_generator,
	"json-diff-checker": t_json_diff_checker,
	"json-escape": t_json_escape,
	"json-flatten": t_json_flatten,
	"json-merge-patch": t_json_merge_patch,
	"json-minify": t_json_minify,
	"json-patch": t_json_patch,
	"json-path-extractor": t_json_path_extractor,
	"json-pointer": t_json_pointer,
	"json-redactor": t_json_redactor,
	"json-repair": t_json_repair,
	"json-schema-validator": t_json_schema_validator,
	"json-sort-keys": t_json_sort_keys,
	"json-stats": t_json_stats,
	"json-structural-diff": t_json_structural_diff,
	"json-to-json-schema": t_json_to_json_schema,
	"json-to-jsonl": t_json_to_jsonl,
	"json-to-markdown-table": t_json_to_markdown_table,
	"json-to-sql": t_json_to_sql,
	"json-to-toml": t_json_to_toml,
	"json-to-typescript": t_json_to_typescript,
	"json-unescape": t_json_unescape,
	"json-unflatten": t_json_unflatten,
	"json5-to-json": t_json5_to_json,
	"jsonc-to-json": t_jsonc_to_json,
	"jsonl-to-csv": t_jsonl_to_csv,
	"jsonl-to-json": t_jsonl_to_json,
	"jwt-decoder": t_jwt_decoder,
	"jwt-generator": t_jwt_generator,
	"kebab-case": t_kebab_case,
	"keyboard-tester": t_keyboard_tester,
	"keyword-density-checker": t_keyword_density_checker,
	"kml-to-geojson": t_kml_to_geojson,
	"kruti-dev-to-unicode": t_kruti_dev_to_unicode,
	"length-converter": t_length_converter,
	"line-counter": t_line_counter,
	"line-numbers": t_line_numbers,
	"line-sorter": t_line_sorter,
	"linkedin-headline-generator": t_linkedin_headline_generator,
	"llms-txt-generator": t_llms_txt_generator,
	"logarithm-calculator": t_logarithm_calculator,
	"lorem-ipsum-generator": t_lorem_ipsum_generator,
	"lumpsum-calculator": t_lumpsum_calculator,
	"mac-address-parser": t_mac_address_parser,
	"macro-calculator": t_macro_calculator,
	"markdown-diff": t_markdown_diff,
	"markdown-formatter": t_markdown_formatter,
	"markdown-link-extractor": t_markdown_link_extractor,
	"markdown-to-pdf": t_markdown_to_pdf,
	"markdown-to-text": t_markdown_to_text,
	"markdown-toc": t_markdown_toc,
	"markup-calculator": t_markup_calculator,
	"meeting-cost-calculator": t_meeting_cost_calculator,
	"meta-tag-checker": t_meta_tag_checker,
	"meta-tag-generator": t_meta_tag_generator,
	"metronome": t_metronome,
	"mic-test": t_mic_test,
	"mime-lookup": t_mime_lookup,
	"mock-data-generator": t_mock_data_generator,
	"modulo-calculator": t_modulo_calculator,
	"morse-code": t_morse_code,
	"mortgage-calculator": t_mortgage_calculator,
	"mouse-test": t_mouse_test,
	"mute-video": t_mute_video,
	"nanoid-generator": t_nanoid_generator,
	"nato-phonetic-alphabet": t_nato_phonetic_alphabet,
	"neet-photo-resizer": t_neet_photo_resizer,
	"noise-generator": t_noise_generator,
	"noise-texture-generator": t_noise_texture_generator,
	"normalize-audio": t_normalize_audio,
	"number-base-converter": t_number_base_converter,
	"number-to-words-converter": t_number_to_words_converter,
	"online-markdown-editor": t_online_markdown_editor,
	"online-notepad": t_online_notepad,
	"open-graph-generator": t_open_graph_generator,
	"pace-calculator": t_pace_calculator,
	"pace-converter": t_pace_converter,
	"packing-slip": t_packing_slip,
	"paint-calculator": t_paint_calculator,
	"pan-card-photo-resizer": t_pan_card_photo_resizer,
	"parts-per-converter": t_parts_per_converter,
	"passport-photo-maker": t_passport_photo_maker,
	"payment-reminder-generator": t_payment_reminder_generator,
	"paypal-fee-calculator": t_paypal_fee_calculator,
	"pdf-add-date": t_pdf_add_date,
	"pdf-bates": t_pdf_bates,
	"pdf-booklet": t_pdf_booklet,
	"pdf-change-password": t_pdf_change_password,
	"pdf-color-adjust": t_pdf_color_adjust,
	"pdf-compare": t_pdf_compare,
	"pdf-compressor": t_pdf_compressor,
	"pdf-compressor-under-200kb": t_pdf_compressor_under_200kb,
	"pdf-crop": t_pdf_crop,
	"pdf-extract": t_pdf_extract,
	"pdf-extract-odd-even": t_pdf_extract_odd_even,
	"pdf-flatten": t_pdf_flatten,
	"pdf-form-filler": t_pdf_form_filler,
	"pdf-grayscale": t_pdf_grayscale,
	"pdf-header-footer": t_pdf_header_footer,
	"pdf-images": t_pdf_images,
	"pdf-interleave": t_pdf_interleave,
	"pdf-linearize": t_pdf_linearize,
	"pdf-merger": t_pdf_merger,
	"pdf-metadata-editor": t_pdf_metadata_editor,
	"pdf-n-up": t_pdf_n_up,
	"pdf-ocr-searchable": t_pdf_ocr_searchable,
	"pdf-organizer": t_pdf_organizer,
	"pdf-page-dimensions": t_pdf_page_dimensions,
	"pdf-page-numbers": t_pdf_page_numbers,
	"pdf-presentation": t_pdf_presentation,
	"pdf-protect": t_pdf_protect,
	"pdf-redact": t_pdf_redact,
	"pdf-restrict": t_pdf_restrict,
	"pdf-reverse": t_pdf_reverse,
	"pdf-rotation": t_pdf_rotation,
	"pdf-sign": t_pdf_sign,
	"pdf-splitter": t_pdf_splitter,
	"pdf-to-jpg-converter": t_pdf_to_jpg_converter,
	"pdf-to-text": t_pdf_to_text,
	"pdf-to-word": t_pdf_to_word,
	"pdf-unlocker": t_pdf_unlocker,
	"pdf-viewer": t_pdf_viewer,
	"pdf-watermark": t_pdf_watermark,
	"percentage-change": t_percentage_change,
	"percentile-calculator": t_percentile_calculator,
	"phone-number-parser": t_phone_number_parser,
	"photo-compressor-under-50kb": t_photo_compressor_under_50kb,
	"photo-name-date-editor": t_photo_name_date_editor,
	"pressure-converter": t_pressure_converter,
	"prime-checker": t_prime_checker,
	"privacy-policy-generator": t_privacy_policy_generator,
	"probability-calculator": t_probability_calculator,
	"profit-margin-calculator": t_profit_margin_calculator,
	"proforma-invoice": t_proforma_invoice,
	"property-roi-calculator": t_property_roi_calculator,
	"protein-intake-calculator": t_protein_intake_calculator,
	"purchase-order": t_purchase_order,
	"px-to-rem": t_px_to_rem,
	"qr-code-reader": t_qr_code_reader,
	"quadratic-solver": t_quadratic_solver,
	"query-string-builder": t_query_string_builder,
	"query-string-parser": t_query_string_parser,
	"quotation-generator": t_quotation_generator,
	"random-color": t_random_color,
	"random-name-generator": t_random_name_generator,
	"random-number": t_random_number,
	"random-team-maker": t_random_team_maker,
	"random-word-generator": t_random_word_generator,
	"rd-calculator": t_rd_calculator,
	"reaction-time-test": t_reaction_time_test,
	"readability-score": t_readability_score,
	"receipt-generator": t_receipt_generator,
	"refresh-rate-test": t_refresh_rate_test,
	"refund-policy-generator": t_refund_policy_generator,
	"regex-escape": t_regex_escape,
	"regex-library": t_regex_library,
	"regex-splitter": t_regex_splitter,
	"regex-tester": t_regex_tester,
	"relative-time": t_relative_time,
	"remove-duplicate-lines": t_remove_duplicate_lines,
	"remove-empty-lines": t_remove_empty_lines,
	"remove-extra-spaces": t_remove_extra_spaces,
	"remove-line-breaks": t_remove_line_breaks,
	"remove-pages-from-pdf": t_remove_pages_from_pdf,
	"remove-silence": t_remove_silence,
	"rent-affordability-calculator": t_rent_affordability_calculator,
	"repeated-phrase-finder": t_repeated_phrase_finder,
	"required-marks-calculator": t_required_marks_calculator,
	"resignation-letter-generator": t_resignation_letter_generator,
	"resize-image-in-cm": t_resize_image_in_cm,
	"resolution-calculator": t_resolution_calculator,
	"resource-hints-generator": t_resource_hints_generator,
	"responsive-font-calculator": t_responsive_font_calculator,
	"resume-ats-score-checker": t_resume_ats_score_checker,
	"revenue-calculator": t_revenue_calculator,
	"reverse-audio": t_reverse_audio,
	"reverse-lines": t_reverse_lines,
	"review-reply-generator": t_review_reply_generator,
	"roas-calculator": t_roas_calculator,
	"roman-numerals-converter": t_roman_numerals_converter,
	"rot13": t_rot13,
	"rrb-group-d-photo-resizer": t_rrb_group_d_photo_resizer,
	"rule-of-72": t_rule_of_72,
	"salary-calculator-india": t_salary_calculator_india,
	"savings-goal-calculator": t_savings_goal_calculator,
	"scientific-calculator": t_scientific_calculator,
	"screen-recorder": t_screen_recorder,
	"semver-calculator": t_semver_calculator,
	"semver-parser": t_semver_parser,
	"sentence-case": t_sentence_case,
	"sentence-counter": t_sentence_counter,
	"seo-title-meta-description-generator": t_seo_title_meta_description_generator,
	"sequence-diagram-generator": t_sequence_diagram_generator,
	"serp-snippet-preview": t_serp_snippet_preview,
	"sgpa-calculator": t_sgpa_calculator,
	"shuffle-lines": t_shuffle_lines,
	"signature-generator": t_signature_generator,
	"simple-interest": t_simple_interest,
	"slug-generator": t_slug_generator,
	"slug-to-text-converter": t_slug_to_text_converter,
	"small-caps-text": t_small_caps_text,
	"smart-quotes": t_smart_quotes,
	"snake-case": t_snake_case,
	"social-meta-validator": t_social_meta_validator,
	"speaker-test": t_speaker_test,
	"sql-in-clause": t_sql_in_clause,
	"sql-minifier": t_sql_minifier,
	"ssc-photo-resizer": t_ssc_photo_resizer,
	"standard-deviation": t_standard_deviation,
	"statistics-calculator": t_statistics_calculator,
	"stereo-to-mono": t_stereo_to_mono,
	"strikethrough-text": t_strikethrough_text,
	"string-length-calculator": t_string_length_calculator,
	"strip-html-tags": t_strip_html_tags,
	"subtitle-fps-retime": t_subtitle_fps_retime,
	"subtitle-time-shifter": t_subtitle_time_shifter,
	"subtitle-to-text": t_subtitle_to_text,
	"svg-optimizer": t_svg_optimizer,
	"swp-calculator": t_swp_calculator,
	"tdee-calculator": t_tdee_calculator,
	"teleprompter": t_teleprompter,
	"terms-and-conditions-generator": t_terms_and_conditions_generator,
	"text-analyzer": t_text_analyzer,
	"text-cleaner": t_text_cleaner,
	"text-compare": t_text_compare,
	"text-repeater": t_text_repeater,
	"text-reverser": t_text_reverser,
	"text-to-binary-converter": t_text_to_binary_converter,
	"text-to-handwriting": t_text_to_handwriting,
	"text-to-tags-converter": t_text_to_tags_converter,
	"tile-calculator": t_tile_calculator,
	"time-calculator": t_time_calculator,
	"timestamp-converter": t_timestamp_converter,
	"tip-calculator": t_tip_calculator,
	"title-case": t_title_case,
	"toml-formatter": t_toml_formatter,
	"toml-to-json": t_toml_to_json,
	"toml-validator": t_toml_validator,
	"tone-generator": t_tone_generator,
	"tsv-to-csv": t_tsv_to_csv,
	"tsv-to-json-converter": t_tsv_to_json_converter,
	"twitter-card-generator": t_twitter_card_generator,
	"type-scale": t_type_scale,
	"ulid-generator": t_ulid_generator,
	"unicode-converter": t_unicode_converter,
	"unicode-inspector": t_unicode_inspector,
	"unicode-to-kruti-dev": t_unicode_to_kruti_dev,
	"unit-price": t_unit_price,
	"upsc-photo-resizer": t_upsc_photo_resizer,
	"upside-down-text": t_upside_down_text,
	"url-cleaner": t_url_cleaner,
	"url-normalizer": t_url_normalizer,
	"user-agent-parser": t_user_agent_parser,
	"vat-calculator": t_vat_calculator,
	"vcard-merge": t_vcard_merge,
	"vcard-split": t_vcard_split,
	"vcard-to-csv": t_vcard_to_csv,
	"video-burn-subtitles": t_video_burn_subtitles,
	"video-compress": t_video_compress,
	"video-converter": t_video_converter,
	"video-crop": t_video_crop,
	"video-editor": t_video_editor,
	"video-frames": t_video_frames,
	"video-inspector": t_video_inspector,
	"video-joiner": t_video_joiner,
	"video-replace-audio": t_video_replace_audio,
	"video-resize": t_video_resize,
	"video-rotate": t_video_rotate,
	"video-speed": t_video_speed,
	"video-thumbnails": t_video_thumbnails,
	"video-to-gif": t_video_to_gif,
	"video-trim": t_video_trim,
	"viewport-calculator": t_viewport_calculator,
	"voice-recorder": t_voice_recorder,
	"webcam-recorder": t_webcam_recorder,
	"webcam-test": t_webcam_test,
	"whitespace-visualizer": t_whitespace_visualizer,
	"wkt-to-geojson": t_wkt_to_geojson,
	"word-counter": t_word_counter,
	"word-frequency-counter": t_word_frequency_counter,
	"word-to-number-converter": t_word_to_number_converter,
	"word-to-pdf": t_word_to_pdf,
	"xlsx-split-sheets": t_xlsx_split_sheets,
	"xlsx-to-csv": t_xlsx_to_csv,
	"xlsx-to-pdf": t_xlsx_to_pdf,
	"xml-formatter": t_xml_formatter,
	"xml-to-json-converter": t_xml_to_json_converter,
	"xml-validator": t_xml_validator,
	"xpath-tester": t_xpath_tester,
	"yaml-formatter": t_yaml_formatter,
	"yaml-to-csv": t_yaml_to_csv,
};
